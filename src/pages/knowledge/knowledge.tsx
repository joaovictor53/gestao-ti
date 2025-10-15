import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  BookOpen,
  Search,
  Plus,
  Filter,
  Eye,
  ThumbsUp,
  Clock,
  User,
  Tag,
  TrendingUp,
  Star,
  FileText,
  Video,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";

const categories = [
  { name: "Hardware", count: 23, color: "bg-blue-100 text-blue-800" },
  { name: "Software", count: 31, color: "bg-green-100 text-green-800" },
  { name: "Rede", count: 18, color: "bg-purple-100 text-purple-800" },
  { name: "Segurança", count: 15, color: "bg-red-100 text-red-800" },
  { name: "Procedimentos", count: 27, color: "bg-yellow-100 text-yellow-800" },
  {
    name: "Troubleshooting",
    count: 42,
    color: "bg-orange-100 text-orange-800",
  },
];

const articles = [
  {
    id: 1,
    title: "Como configurar impressora em rede",
    category: "Hardware",
    author: "Carlos Tech",
    views: 1245,
    likes: 23,
    publishedAt: "2024-01-10",
    summary:
      "Guia completo para configurar impressoras em rede local, incluindo drivers e configurações de segurança.",
    tags: ["impressora", "rede", "configuração"],
    type: "article",
    featured: true,
  },
  {
    id: 2,
    title: "Resolução de problemas de conectividade WiFi",
    category: "Rede",
    author: "Maria Santos",
    views: 2156,
    likes: 45,
    publishedAt: "2024-01-08",
    summary:
      "Métodos sistemáticos para diagnosticar e resolver problemas de conexão WiFi em ambiente corporativo.",
    tags: ["wifi", "rede", "troubleshooting"],
    type: "article",
    featured: false,
  },
  {
    id: 3,
    title: "Backup e Restauração de Dados - Tutorial Completo",
    category: "Procedimentos",
    author: "João Silva",
    views: 890,
    likes: 18,
    publishedAt: "2024-01-05",
    summary:
      "Procedimento detalhado para backup e restauração de dados críticos da empresa.",
    tags: ["backup", "dados", "segurança"],
    type: "video",
    featured: true,
  },
  {
    id: 4,
    title: "Política de Senhas Corporativas",
    category: "Segurança",
    author: "Ana Costa",
    views: 756,
    likes: 12,
    publishedAt: "2024-01-03",
    summary:
      "Diretrizes e melhores práticas para criação e gerenciamento de senhas seguras.",
    tags: ["senhas", "segurança", "política"],
    type: "article",
    featured: false,
  },
  {
    id: 5,
    title: "Instalação de Software Corporativo",
    category: "Software",
    author: "Carlos Tech",
    views: 1334,
    likes: 28,
    publishedAt: "2024-01-01",
    summary:
      "Passo a passo para instalação padronizada de softwares na rede corporativa.",
    tags: ["software", "instalação", "padronização"],
    type: "article",
    featured: false,
  },
];

const popularTopics = [
  { name: "Configuração de Email", searches: 245 },
  { name: "Problemas de Impressão", searches: 189 },
  { name: "Acesso Remoto", searches: 167 },
  { name: "Backup Automático", searches: 134 },
  { name: "Antivírus Corporativo", searches: 112 },
];

const Knowledge = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      selectedCategory === "all" || article.category === selectedCategory;
    const matchesSearch =
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return matchesCategory && matchesSearch;
  });

  const getTypeIcon = (type: string) => {
    return type === "video" ? Video : FileText;
  };

  const getCategoryColor = (category: string) => {
    const cat = categories.find((c) => c.name === category);
    return cat ? cat.color : "bg-gray-100 text-gray-800";
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Base de Conhecimento (Em Desenvolvimento)
          </h1>
          <p className="text-muted-foreground">
            Artigos, tutoriais e documentação técnica
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Artigo
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar artigos, tutoriais..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Categorias</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setSelectedCategory("all")}
              >
                <Tag className="h-4 w-4 mr-2" />
                Todas ({articles.length})
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.name}
                  variant={
                    selectedCategory === category.name ? "default" : "ghost"
                  }
                  className="w-full justify-between"
                  onClick={() => setSelectedCategory(category.name)}
                >
                  <span>{category.name}</span>
                  <Badge variant="secondary">{category.count}</Badge>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Popular Topics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Tópicos Populares
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {popularTopics.map((topic, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{topic.name}</span>
                  <Badge variant="outline">{topic.searches}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Featured Articles */}
          {selectedCategory === "all" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Artigos em Destaque
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {articles
                    .filter((article) => article.featured)
                    .map((article) => (
                      <div
                        key={article.id}
                        className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            {getTypeIcon(article.type) === Video ? (
                              <Video className="h-5 w-5 text-primary" />
                            ) : (
                              <FileText className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium mb-1 line-clamp-2">
                              {article.title}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {article.summary}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge
                                className={getCategoryColor(article.category)}
                              >
                                {article.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {article.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="h-3 w-3" />
                              {article.likes}
                            </span>
                          </div>
                          <Button variant="outline" size="sm">
                            Ler
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Articles List */}
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedCategory === "all"
                  ? "Todos os Artigos"
                  : `Artigos - ${selectedCategory}`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredArticles.map((article) => (
                  <div
                    key={article.id}
                    className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-accent rounded-lg">
                        {getTypeIcon(article.type) === Video ? (
                          <Video className="h-5 w-5 text-primary" />
                        ) : (
                          <FileText className="h-5 w-5 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-medium mb-1">
                              {article.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {article.summary}
                            </p>
                          </div>
                          {article.featured && (
                            <Star
                              className="h-4 w-4 text-yellow-500 ml-2"
                              fill="currentColor"
                            />
                          )}
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                          <Badge className={getCategoryColor(article.category)}>
                            {article.category}
                          </Badge>
                          {article.tags.map((tag, tagIndex) => (
                            <Badge
                              key={tagIndex}
                              variant="outline"
                              className="text-xs"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {getInitials(article.author)}
                                </AvatarFallback>
                              </Avatar>
                              <span>{article.author}</span>
                            </div>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {article.publishedAt}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {article.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="h-3 w-3" />
                              {article.likes}
                            </span>
                          </div>
                          <Button variant="outline" size="sm">
                            Ler Artigo
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Knowledge;
