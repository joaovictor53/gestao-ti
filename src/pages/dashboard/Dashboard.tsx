import { DashboardStats } from "./components/DashboardStats"

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral do sistema de gestão de TI
        </p>
      </div>
      
      <DashboardStats />
    </div>
  )
}

export default Dashboard