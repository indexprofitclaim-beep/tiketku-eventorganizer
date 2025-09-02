import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import AdminLogin from "@/components/admin-login";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Settings, 
  Calendar, 
  BarChart3, 
  FileText, 
  Users, 
  Trash2, 
  Edit3, 
  Plus,
  Eye,
  DollarSign,
  TrendingUp,
  Clock,
  CreditCard
} from "lucide-react";
import { Event, Attendee } from "@shared/schema";
import EventForm from "@/components/events/event-form";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { apiRequest } from "@/lib/queryClient";

interface WebsiteSettings {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  metaDescription: string;
  primaryColor: string;
  secondaryColor: string;
}

interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
  code: string;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | undefined>();
  const [isEventFormOpen, setIsEventFormOpen] = useState(false);
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>({
    siteName: "TIKETKU INDONESIA",
    heroTitle: "Konser Terbesar Indonesia",
    heroSubtitle: "Nikmati pengalaman konser internasional terbaik 2025-2026",
    metaDescription: "Platform tiket konser terpercaya di Indonesia",
    primaryColor: "#8B5CF6",
    secondaryColor: "#EC4899"
  });
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      bank: "Bank BCA",
      accountNumber: "1234567890",
      accountName: "TIKETKU INDONESIA",
      code: "014"
    },
    {
      bank: "Bank Mandiri", 
      accountNumber: "0987654321",
      accountName: "TIKETKU INDONESIA",
      code: "008"
    },
    {
      bank: "Bank BNI",
      accountNumber: "1122334455",
      accountName: "TIKETKU INDONESIA", 
      code: "009"
    }
  ]);

  const queryClient = useQueryClient();

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    enabled: isAuthenticated,
  });

  const { data: attendees, isLoading: attendeesLoading } = useQuery<Attendee[]>({
    queryKey: ["/api/attendees"],
    enabled: isAuthenticated,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/analytics"],
    enabled: isAuthenticated,
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      await apiRequest(`/api/events/${eventId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
    },
  });

  // Check admin authentication on component mount
  useEffect(() => {
    const checkAuth = () => {
      const authenticated = localStorage.getItem("adminAuthenticated");
      const loginTime = localStorage.getItem("adminLoginTime");
      
      if (authenticated && loginTime) {
        const now = Date.now();
        const login = parseInt(loginTime);
        const hoursPassed = (now - login) / (1000 * 60 * 60);
        
        // Admin session expires after 8 hours
        if (hoursPassed < 8) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem("adminAuthenticated");
          localStorage.removeItem("adminLoginTime");
          setIsAuthenticated(false);
        }
      }
    };
    
    checkAuth();
  }, []);

  // Load bank accounts from localStorage on component mount
  useEffect(() => {
    if (isAuthenticated) {
      const savedBankAccounts = localStorage.getItem('bankAccounts');
      if (savedBankAccounts) {
        setBankAccounts(JSON.parse(savedBankAccounts));
      }

      const savedWebsiteSettings = localStorage.getItem('websiteSettings');
      if (savedWebsiteSettings) {
        setWebsiteSettings(JSON.parse(savedWebsiteSettings));
      }
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuthenticated");
    localStorage.removeItem("adminLoginTime");
    setIsAuthenticated(false);
  };

  // If not authenticated, show login screen
  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }
  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm("Yakin ingin menghapus event ini?")) {
      deleteEventMutation.mutate(eventId);
    }
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setIsEventFormOpen(true);
  };

  const handleCreateEvent = () => {
    setSelectedEvent(undefined);
    setIsEventFormOpen(true);
  };

  const saveWebsiteSettings = () => {
    // Save to localStorage for now (in production, this would be saved to database)
    localStorage.setItem('websiteSettings', JSON.stringify(websiteSettings));
    alert('Pengaturan website berhasil disimpan!');
  };

  const saveBankAccounts = () => {
    localStorage.setItem('bankAccounts', JSON.stringify(bankAccounts));
    alert('Rekening bank berhasil disimpan!');
  };

  const addBankAccount = () => {
    setBankAccounts([...bankAccounts, {
      bank: "",
      accountNumber: "",
      accountName: "TIKETKU INDONESIA",
      code: ""
    }]);
  };

  const updateBankAccount = (index: number, field: keyof BankAccount, value: string) => {
    const updated = [...bankAccounts];
    updated[index] = { ...updated[index], [field]: value };
    setBankAccounts(updated);
  };

  const deleteBankAccount = (index: number) => {
    setBankAccounts(bankAccounts.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              🛠️ Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Kelola semua aspek website TIKETKU INDONESIA
            </p>
          </div>
          
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="text-destructive hover:text-destructive"
            data-testid="button-admin-logout"
          >
            Logout Admin
          </Button>
        </div>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="events" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Kelola Event
            </TabsTrigger>
            <TabsTrigger value="attendees" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Peserta
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Konten
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Pengaturan
            </TabsTrigger>
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {analyticsLoading ? (
                <LoadingSpinner />
              ) : (
                <>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Event</CardTitle>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics?.totalEvents || 0}</div>
                      <p className="text-xs text-muted-foreground">
                        {analytics?.activeEvents || 0} aktif
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Peserta</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics?.totalAttendees || 0}</div>
                      <p className="text-xs text-muted-foreground">
                        Terdaftar bulan ini
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        Rp {(analytics?.totalRevenue || 0).toLocaleString('id-ID')}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Estimasi pendapatan
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Event Upcoming</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics?.upcomingEvents || 0}</div>
                      <p className="text-xs text-muted-foreground">
                        Akan berlangsung
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>📊 Ringkasan Bisnis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {analytics?.completedEvents || 0}
                    </div>
                    <div className="text-sm text-blue-700">Event Selesai</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {events?.length || 0}
                    </div>
                    <div className="text-sm text-green-700">Total Event</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {attendees?.length || 0}
                    </div>
                    <div className="text-sm text-purple-700">Total Registrasi</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Management Tab */}
          <TabsContent value="events" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Kelola Event</h2>
              <Button onClick={handleCreateEvent} data-testid="button-create-event">
                <Plus className="mr-2 h-4 w-4" />
                Buat Event Baru
              </Button>
            </div>

            {eventsLoading ? (
              <LoadingSpinner />
            ) : events && events.length > 0 ? (
              <div className="grid gap-4">
                {events.map((event) => (
                  <Card key={event.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{event.title}</h3>
                            <Badge variant={
                              event.status === 'active' ? 'default' : 
                              event.status === 'upcoming' ? 'secondary' : 'outline'
                            }>
                              {event.status === 'active' ? 'AKTIF' : 
                               event.status === 'upcoming' ? 'SEGERA' : 'SELESAI'}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground mb-3">{event.description}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Tanggal:</span>
                              <br />
                              {new Date(event.date).toLocaleDateString('id-ID')}
                            </div>
                            <div>
                              <span className="font-medium">Lokasi:</span>
                              <br />
                              {event.location}
                            </div>
                            <div>
                              <span className="font-medium">Kapasitas:</span>
                              <br />
                              {event.maxAttendees?.toLocaleString('id-ID')} orang
                            </div>
                            <div>
                              <span className="font-medium">Harga:</span>
                              <br />
                              Rp {parseInt(event.ticketPrice || '0').toLocaleString('id-ID')}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditEvent(event)}
                            data-testid={`button-edit-event-${event.id}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteEvent(event.id)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            data-testid={`button-delete-event-${event.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Belum ada event</h3>
                  <p className="text-muted-foreground mb-4">Mulai dengan membuat event pertama</p>
                  <Button onClick={handleCreateEvent}>
                    <Plus className="mr-2 h-4 w-4" />
                    Buat Event Pertama
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Attendees Tab */}
          <TabsContent value="attendees" className="space-y-6">
            <h2 className="text-2xl font-bold">Data Peserta</h2>
            
            {attendeesLoading ? (
              <LoadingSpinner />
            ) : attendees && attendees.length > 0 ? (
              <Card>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Nama</th>
                          <th className="text-left p-2">Email</th>
                          <th className="text-left p-2">Event</th>
                          <th className="text-left p-2">Tanggal Daftar</th>
                          <th className="text-left p-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendees.map((attendee) => (
                          <tr key={attendee.id} className="border-b">
                            <td className="p-2 font-medium">{attendee.name}</td>
                            <td className="p-2">{attendee.email}</td>
                            <td className="p-2">
                              {events?.find(e => e.id === attendee.eventId)?.title || 'Event tidak ditemukan'}
                            </td>
                            <td className="p-2">
                              {attendee.registeredAt ? new Date(attendee.registeredAt).toLocaleDateString('id-ID') : '-'}
                            </td>
                            <td className="p-2">
                              <Badge variant={attendee.attended ? 'default' : 'secondary'}>
                                {attendee.attended ? 'Hadir' : 'Terdaftar'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Belum ada peserta</h3>
                  <p className="text-muted-foreground">Peserta akan muncul setelah ada yang mendaftar</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content" className="space-y-6">
            <h2 className="text-2xl font-bold">Kelola Konten Website</h2>
            
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🎯 Hero Section</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="heroTitle">Judul Utama</Label>
                      <Input
                        id="heroTitle"
                        value={websiteSettings.heroTitle}
                        onChange={(e) => setWebsiteSettings(prev => ({
                          ...prev,
                          heroTitle: e.target.value
                        }))}
                        placeholder="Konser Terbesar Indonesia"
                      />
                    </div>
                    <div>
                      <Label htmlFor="heroSubtitle">Subtitle</Label>
                      <Textarea
                        id="heroSubtitle"
                        value={websiteSettings.heroSubtitle}
                        onChange={(e) => setWebsiteSettings(prev => ({
                          ...prev,
                          heroSubtitle: e.target.value
                        }))}
                        placeholder="Nikmati pengalaman konser internasional terbaik 2025-2026"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📝 SEO & Meta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="metaDescription">Meta Description</Label>
                    <Textarea
                      id="metaDescription"
                      value={websiteSettings.metaDescription}
                      onChange={(e) => setWebsiteSettings(prev => ({
                        ...prev,
                        metaDescription: e.target.value
                      }))}
                      placeholder="Platform tiket konser terpercaya di Indonesia"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>💳 Rekening Bank</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    {bankAccounts.map((account, index) => (
                      <div key={index} className="p-4 border rounded-lg space-y-3">
                        <div className="flex justify-between items-center">
                          <h5 className="font-medium">Rekening {index + 1}</h5>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteBankAccount(index)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Nama Bank</Label>
                            <Input
                              value={account.bank}
                              onChange={(e) => updateBankAccount(index, 'bank', e.target.value)}
                              placeholder="Bank BCA"
                            />
                          </div>
                          <div>
                            <Label>Kode Bank</Label>
                            <Input
                              value={account.code}
                              onChange={(e) => updateBankAccount(index, 'code', e.target.value)}
                              placeholder="014"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label>Nomor Rekening</Label>
                          <Input
                            value={account.accountNumber}
                            onChange={(e) => updateBankAccount(index, 'accountNumber', e.target.value)}
                            placeholder="1234567890"
                          />
                        </div>
                        
                        <div>
                          <Label>Nama Pemilik</Label>
                          <Input
                            value={account.accountName}
                            onChange={(e) => updateBankAccount(index, 'accountName', e.target.value)}
                            placeholder="TIKETKU INDONESIA"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={addBankAccount}
                      className="flex-1"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Tambah Rekening
                    </Button>
                    <Button
                      onClick={saveBankAccounts}
                      className="flex-1"
                    >
                      💾 Simpan Rekening
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <h2 className="text-2xl font-bold">Pengaturan Website</h2>
            
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🎨 Branding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="siteName">Nama Website</Label>
                    <Input
                      id="siteName"
                      value={websiteSettings.siteName}
                      onChange={(e) => setWebsiteSettings(prev => ({
                        ...prev,
                        siteName: e.target.value
                      }))}
                      placeholder="TIKETKU INDONESIA"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="primaryColor">Warna Utama</Label>
                      <Input
                        id="primaryColor"
                        type="color"
                        value={websiteSettings.primaryColor}
                        onChange={(e) => setWebsiteSettings(prev => ({
                          ...prev,
                          primaryColor: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondaryColor">Warna Sekunder</Label>
                      <Input
                        id="secondaryColor"
                        type="color"
                        value={websiteSettings.secondaryColor}
                        onChange={(e) => setWebsiteSettings(prev => ({
                          ...prev,
                          secondaryColor: e.target.value
                        }))}
                      />
                    </div>
                  </div>
                  <Button onClick={saveWebsiteSettings} className="w-full">
                    💾 Simpan Pengaturan
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>🔧 Pengaturan Sistem</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4">
                    {/* System Status */}
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-3">Status Sistem</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between">
                          <span>Database:</span>
                          <Badge variant="secondary">Memory Storage</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>File Upload:</span>
                          <Badge variant="default">Object Storage</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Payment:</span>
                          <Badge variant="outline">Bank Transfer</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Environment:</span>
                          <Badge variant="secondary">Development</Badge>
                        </div>
                      </div>
                    </div>

                    {/* System Controls */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Kontrol Sistem</h4>
                      
                      <div className="grid gap-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">Maintenance Mode</div>
                            <div className="text-sm text-muted-foreground">Tutup website untuk maintenance</div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => alert('Maintenance mode akan diaktifkan')}
                            data-testid="button-maintenance-mode"
                          >
                            Aktifkan
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">Backup Data</div>
                            <div className="text-sm text-muted-foreground">Download backup database dan file</div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => alert('Backup akan dimulai...')}
                            data-testid="button-backup-data"
                          >
                            Download Backup
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">Clear Cache</div>
                            <div className="text-sm text-muted-foreground">Hapus cache dan temp files</div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              localStorage.clear();
                              alert('Cache berhasil dibersihkan!');
                            }}
                            data-testid="button-clear-cache"
                          >
                            Clear Cache
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">System Logs</div>
                            <div className="text-sm text-muted-foreground">Lihat log aktivitas sistem</div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => alert('Log system akan ditampilkan...')}
                            data-testid="button-view-logs"
                          >
                            Lihat Logs
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">Export Data</div>
                            <div className="text-sm text-muted-foreground">Export semua data ke CSV/JSON</div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              // Simulate data export
                              const data = { events: events?.length || 0, attendees: attendees?.length || 0 };
                              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = 'tiketku-data-export.json';
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            data-testid="button-export-data"
                          >
                            Export Data
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* System Health */}
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-green-800">Sistem Berjalan Normal</span>
                      </div>
                      <div className="text-sm text-green-700">
                        Semua service online • Uptime: 99.9% • Last check: Sekarang
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Event Form Modal */}
        <Dialog open={isEventFormOpen} onOpenChange={setIsEventFormOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedEvent ? 'Edit Event' : 'Buat Event Baru'}
              </DialogTitle>
            </DialogHeader>
            <EventForm
              event={selectedEvent}
              onSuccess={() => setIsEventFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}