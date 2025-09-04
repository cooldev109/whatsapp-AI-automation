import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Users, 
  MessageSquare, 
  BarChart3, 
  Search, 
  Filter, 
  Eye, 
  Download, 
  Trash2,
  Crown,
  User,
  Calendar,
  Phone,
  Globe,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  phoneNumber: string;
  name?: string;
  subscriptionStatus: 'free' | 'pro';
  language: string;
  createdAt: string;
  lastActiveAt?: string;
  totalMessages: number;
  businessPlanStatus?: 'draft' | 'in_progress' | 'completed';
  planCompletionPercentage?: number;
}

interface ChatMessage {
  id: string;
  userId: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: string;
  metadata?: {
    source?: string;
    context?: string;
  };
}

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  proUsers: number;
  freeUsers: number;
  totalMessages: number;
  averageMessagesPerUser: number;
  usersWithBusinessPlans: number;
  completedBusinessPlans: number;
}

const AdminPage: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [filters, setFilters] = useState({
    subscriptionStatus: 'all' as 'all' | 'free' | 'pro',
    search: '',
    page: 1,
    limit: 20
  });
  const [selectError, setSelectError] = useState(false);

  // Fetch admin statistics
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminAPI.getAdminStats,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch users with filters
  const { data: usersData, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['admin-users', filters],
    queryFn: () => adminAPI.getAllUsers(filters as any),
    enabled: true,
  });

  // Fetch chat history for selected user
  const { data: chatHistory, isLoading: chatLoading } = useQuery({
    queryKey: ['admin-chat-history', selectedUser?.id],
    queryFn: () => selectedUser ? adminAPI.getUserChatHistory(selectedUser.id) : null,
    enabled: !!selectedUser,
  });

  const handleFilterChange = useCallback((key: string, value: string | number) => {
    // Prevent rapid state updates that might cause DOM issues
    setFilters(prev => {
      if (prev[key] === value) return prev; // No change needed
      
      return {
        ...prev,
        [key]: value,
        page: 1 // Reset to first page when filters change
      };
    });
  }, []);

  const handleUserAction = async (action: 'upgrade' | 'downgrade' | 'delete', userId: string) => {
    try {
      switch (action) {
        case 'upgrade':
          await adminAPI.updateUserSubscription(userId, 'pro');
          toast.success('Usuário atualizado para Pro');
          break;
        case 'downgrade':
          await adminAPI.updateUserSubscription(userId, 'free');
          toast.success('Usuário atualizado para Free');
          break;
        case 'delete':
          if (confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
            await adminAPI.deleteUser(userId);
            toast.success('Usuário excluído com sucesso');
          }
          break;
      }
      refetchUsers();
    } catch (error) {
      toast.error('Erro ao executar ação');
      console.error('User action error:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPhoneNumber = (phone: string) => {
    return phone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const stats = statsData?.data;
  const users = usersData?.data?.users || [];
  const totalPages = usersData?.data?.totalPages || 1;

  // Cleanup effect to prevent DOM manipulation issues
  useEffect(() => {
    return () => {
      // Cleanup function to prevent memory leaks
      setSelectedUser(null);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie usuários e monitore a plataforma</p>
          </div>
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-500" />
            <span className="text-sm font-medium">Administrador</span>
          </div>
        </div>

        {/* Statistics Cards */}
        {!statsLoading && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.activeUsers} ativos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuários Pro</CardTitle>
                <Crown className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.proUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {((stats.proUsers / stats.totalUsers) * 100).toFixed(1)}% do total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Mensagens</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalMessages}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.averageMessagesPerUser.toFixed(1)} por usuário
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Planos de Negócio</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.usersWithBusinessPlans}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.completedBusinessPlans} completos
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Usuários
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filtros
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Buscar por nome ou telefone..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="relative">
                    {!selectError ? (
                      <Select
                        value={filters.subscriptionStatus}
                        onValueChange={(value) => {
                          try {
                            handleFilterChange('subscriptionStatus', value);
                          } catch (error) {
                            console.error('Filter change error:', error);
                            toast.error('Error updating filter');
                            setSelectError(true);
                          }
                        }}
                        key={`subscription-filter-${filters.subscriptionStatus}`}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Subscription Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="pro">Pro</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="w-[180px] h-10 border rounded-md flex items-center px-3 text-sm text-muted-foreground">
                        Filter Error - Refresh page
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>Lista de Usuários</CardTitle>
                <CardDescription>
                  {usersData?.data?.total || 0} usuários encontrados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Usuário</TableHead>
                          <TableHead>Telefone</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Mensagens</TableHead>
                          <TableHead>Plano</TableHead>
                          <TableHead>Cadastro</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  <User className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">
                                    {user.name || 'Sem nome'}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    ID: {user.id.slice(0, 8)}...
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-muted-foreground" />
                                {formatPhoneNumber(user.phoneNumber)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={user.subscriptionStatus === 'pro' ? 'default' : 'secondary'}>
                                {user.subscriptionStatus === 'pro' ? (
                                  <Crown className="w-3 h-3 mr-1" />
                                ) : (
                                  <User className="w-3 h-3 mr-1" />
                                )}
                                {user.subscriptionStatus.toUpperCase()}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3 text-muted-foreground" />
                                {user.totalMessages}
                              </div>
                            </TableCell>
                            <TableCell>
                              {user.businessPlanStatus ? (
                                <Badge variant="outline">
                                  {user.businessPlanStatus === 'completed' ? 'Completo' : 
                                   user.businessPlanStatus === 'in_progress' ? 'Em andamento' : 'Rascunho'}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">Nenhum</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                {formatDate(user.createdAt)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setSelectedUser(user)}
                                    >
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-4xl max-h-[80vh]">
                                    <DialogHeader>
                                      <DialogTitle>Detalhes do Usuário</DialogTitle>
                                      <DialogDescription>
                                        Informações completas e histórico de chat
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      {/* User Details */}
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <h4 className="font-medium mb-2">Informações Básicas</h4>
                                          <div className="space-y-2 text-sm">
                                            <div><strong>Nome:</strong> {user.name || 'Não informado'}</div>
                                            <div><strong>Telefone:</strong> {formatPhoneNumber(user.phoneNumber)}</div>
                                            <div><strong>Idioma:</strong> {user.language}</div>
                                            <div><strong>Cadastro:</strong> {formatDate(user.createdAt)}</div>
                                            {user.lastActiveAt && (
                                              <div><strong>Última atividade:</strong> {formatDate(user.lastActiveAt)}</div>
                                            )}
                                          </div>
                                        </div>
                                        <div>
                                          <h4 className="font-medium mb-2">Estatísticas</h4>
                                          <div className="space-y-2 text-sm">
                                            <div><strong>Total de mensagens:</strong> {user.totalMessages}</div>
                                            <div><strong>Status da assinatura:</strong> {user.subscriptionStatus.toUpperCase()}</div>
                                            <div><strong>Status do plano:</strong> {user.businessPlanStatus || 'Nenhum'}</div>
                                            {user.planCompletionPercentage && (
                                              <div><strong>Progresso do plano:</strong> {user.planCompletionPercentage}%</div>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      <Separator />

                                      {/* Chat History */}
                                      <div>
                                        <h4 className="font-medium mb-2">Histórico de Chat</h4>
                                        {chatLoading ? (
                                          <div className="flex items-center justify-center py-4">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                                          </div>
                                        ) : chatHistory?.data ? (
                                          <ScrollArea className="h-64 border rounded-md p-4">
                                            <div className="space-y-3">
                                              {chatHistory.data.messages.map((message: ChatMessage) => (
                                                <div
                                                  key={message.id}
                                                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                                                >
                                                  <div
                                                    className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg text-sm ${
                                                      message.type === 'user'
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-muted'
                                                    }`}
                                                  >
                                                    <div className="mb-1 text-xs opacity-70">
                                                      {formatDate(message.timestamp)}
                                                    </div>
                                                    <div className="whitespace-pre-wrap">{message.content}</div>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </ScrollArea>
                                        ) : (
                                          <p className="text-muted-foreground text-sm">Nenhuma mensagem encontrada</p>
                                        )}
                                      </div>

                                      {/* Actions */}
                                      <div className="flex gap-2 pt-4">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => handleUserAction(
                                            user.subscriptionStatus === 'pro' ? 'downgrade' : 'upgrade',
                                            user.id
                                          )}
                                        >
                                          {user.subscriptionStatus === 'pro' ? 'Remover Pro' : 'Tornar Pro'}
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            // Export user data
                                            adminAPI.exportUserData(user.id).then(response => {
                                              if (response.success && response.data?.downloadUrl) {
                                                window.open(response.data.downloadUrl, '_blank');
                                              }
                                            });
                                          }}
                                        >
                                          <Download className="w-4 h-4 mr-1" />
                                          Exportar
                                        </Button>
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          onClick={() => handleUserAction('delete', user.id)}
                                        >
                                          <Trash2 className="w-4 h-4 mr-1" />
                                          Excluir
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          Página {filters.page} de {totalPages}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={filters.page <= 1}
                            onClick={() => handleFilterChange('page', filters.page - 1)}
                          >
                            Anterior
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={filters.page >= totalPages}
                            onClick={() => handleFilterChange('page', filters.page + 1)}
                          >
                            Próxima
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Analytics em Desenvolvimento</CardTitle>
                <CardDescription>
                  Gráficos e métricas avançadas serão implementados em breve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Analytics detalhados estarão disponíveis em breve
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPage; 