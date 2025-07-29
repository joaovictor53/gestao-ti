import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// --- ENUMS ---
export const deviceTypeEnum = pgEnum("device_type", [
  "Computador", "Notebook", "Celular", "Tablet", "Impressora", "Monitor", "Servidor", "Outros",
]);
export const deviceStatusEnum = pgEnum("device_status", [
  "Em uso", "Em estoque", "Manutenção", "Inativo",
]);
export const userRoleEnum = pgEnum("user_role", ["ADMIN", "TECHNICIAN", "USER"]);
export const ticketStatusEnum = pgEnum("ticket_status", [
  "ABERTO", "EM_ATENDIMENTO", "AGUARDANDO_RESPOSTA", "FECHADO",
]);
export const ticketPriorityEnum = pgEnum("ticket_priority", ["BAIXA", "MEDIA", "ALTA"]);


// --- TABELAS ---

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tabela de Usuários mesclada com os campos da sua app e do better-auth
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  // Campos da sua aplicação
  role: userRoleEnum("role").default("USER").notNull(),
  isCoordinator: boolean("is_coordinator").default(false).notNull(),
  departmentId: integer("department_id").references(() => departments.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

// Tabela de Sessões (do better-auth)
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
});

// Tabela de Contas (do better-auth)
export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

// Tabela de Verificações (do better-auth) com a coluna 'userId' CORRIGIDA
export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  // CORREÇÃO: Adicionada a referência ao usuário
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").$defaultFn(
    () => new Date(),
  ),
  updatedAt: timestamp("updated_at").$defaultFn(
    () => new Date(),
  ),
});


// --- Tabelas da sua Aplicação ---
export const devices = pgTable("devices", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: deviceTypeEnum("type").notNull(),
  status: deviceStatusEnum("status").default("Em estoque").notNull(),
  location: text("location"),
  brand: text("brand"),
  model: text("model"),
  serialNumber: text("serial_number").unique(),
  purchaseDate: timestamp("purchase_date"),
  notes: text("notes"),
  departmentId: integer("department_id").references(() => departments.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  status: ticketStatusEnum("status").default("ABERTO").notNull(),
  priority: ticketPriorityEnum("priority").default("MEDIA").notNull(),
  requesterId: text("requester_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  assigneeId: text("assignee_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at"),
});

export const ticketComments = pgTable("ticket_comments", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  ticketId: integer("ticket_id").notNull().references(() => tickets.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ticketsToDevices = pgTable(
  "tickets_to_devices",
  {
    ticketId: integer("ticket_id").notNull().references(() => tickets.id, { onDelete: "cascade" }),
    deviceId: integer("device_id").notNull().references(() => devices.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.ticketId, t.deviceId] }),
  }),
);

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});


// --- RELAÇÕES ---

export const departmentsRelations = relations(departments, ({ many }) => ({
  devices: many(devices),
  users: many(users),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  department: one(departments, { fields: [users.departmentId], references: [departments.id] }),
  devices: many(devices),
  requestedTickets: many(tickets, { relationName: "requester" }),
  assignedTickets: many(tickets, { relationName: "assignee" }),
  comments: many(ticketComments),
  notifications: many(notifications),
  // Relações de Autenticação
  accounts: many(accounts),
  sessions: many(sessions),
  verificationTokens: many(verifications),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

// CORREÇÃO: A definição da relação de `verifications` está correta agora
export const verificationsRelations = relations(verifications, ({ one }) => ({
  user: one(users, { fields: [verifications.userId], references: [users.id] }),
}));

export const devicesRelations = relations(devices, ({ one, many }) => ({
  department: one(departments, { fields: [devices.departmentId], references: [departments.id] }),
  user: one(users, { fields: [devices.userId], references: [users.id] }),
  tickets: many(ticketsToDevices),
}));

export const ticketsRelations = relations(tickets, ({ one, many }) => ({
  requester: one(users, { fields: [tickets.requesterId], references: [users.id], relationName: "requester" }),
  assignee: one(users, { fields: [tickets.assigneeId], references: [users.id], relationName: "assignee" }),
  comments: many(ticketComments),
  devices: many(ticketsToDevices),
}));

export const ticketCommentsRelations = relations(ticketComments, ({ one }) => ({
  author: one(users, { fields: [ticketComments.authorId], references: [users.id] }),
  ticket: one(tickets, { fields: [ticketComments.ticketId], references: [tickets.id] }),
}));

export const ticketsToDevicesRelations = relations(ticketsToDevices, ({ one }) => ({
  ticket: one(tickets, { fields: [ticketsToDevices.ticketId], references: [tickets.id] }),
  device: one(devices, { fields: [ticketsToDevices.deviceId], references: [devices.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));



// --- TIPOS EXPORTADOS ---
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Device = typeof devices.$inferSelect;
export type NewDevice = typeof devices.$inferInsert;
export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
export type TicketComment = typeof ticketComments.$inferSelect;
export type NewTicketComment = typeof ticketComments.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;