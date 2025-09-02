import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import AdminLogin from "@/components/admin-login";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Edit, Plus, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
  code: string;
}

export default function SubAdmin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [formData, setFormData] = useState({
    bank: "",
    accountNumber: "",
    accountName: "",
    code: ""
  });
  const { toast } = useToast();

  // Check subadmin authentication on component mount
  useEffect(() => {
    const checkAuth = () => {
      const authenticated = localStorage.getItem("subadminAuthenticated");
      const loginTime = localStorage.getItem("subadminLoginTime");
      
      if (authenticated && loginTime) {
        const now = Date.now();
        const login = parseInt(loginTime);
        const hoursPassed = (now - login) / (1000 * 60 * 60);
        
        // Subadmin session expires after 8 hours
        if (hoursPassed < 8) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem("subadminAuthenticated");
          localStorage.removeItem("subadminLoginTime");
          setIsAuthenticated(false);
        }
      }
    };
    
    checkAuth();
  }, []);

  // Load bank accounts from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("bankAccounts");
    if (stored) {
      try {
        const accounts = JSON.parse(stored);
        setBankAccounts(accounts);
      } catch (error) {
        console.error("Error loading bank accounts:", error);
      }
    } else {
      // Initialize with default accounts if none exist
      const defaultAccounts = [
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
      ];
      setBankAccounts(defaultAccounts);
      localStorage.setItem("bankAccounts", JSON.stringify(defaultAccounts));
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("subadminAuthenticated");
    localStorage.removeItem("subadminLoginTime");
    setIsAuthenticated(false);
  };

  // If not authenticated, show login screen
  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} role="subadmin" />;
  }

  // Save bank accounts to localStorage
  const saveBankAccounts = (accounts: BankAccount[]) => {
    localStorage.setItem("bankAccounts", JSON.stringify(accounts));
    setBankAccounts(accounts);
  };

  const handleCreateAccount = () => {
    if (!formData.bank || !formData.accountNumber || !formData.accountName || !formData.code) {
      toast({
        title: "Error",
        description: "Semua field harus diisi",
        variant: "destructive",
      });
      return;
    }

    const updatedAccounts = [...bankAccounts, formData];
    saveBankAccounts(updatedAccounts);
    
    setFormData({ bank: "", accountNumber: "", accountName: "", code: "" });
    setIsCreateModalOpen(false);
    
    toast({
      title: "Berhasil",
      description: "Rekening bank berhasil ditambahkan",
    });
  };

  const handleEditAccount = () => {
    if (!editingAccount || !formData.bank || !formData.accountNumber || !formData.accountName || !formData.code) {
      toast({
        title: "Error",
        description: "Semua field harus diisi",
        variant: "destructive",
      });
      return;
    }

    const editIndex = bankAccounts.findIndex(account => 
      account.bank === editingAccount.bank && account.accountNumber === editingAccount.accountNumber
    );
    
    if (editIndex !== -1) {
      const updatedAccounts = [...bankAccounts];
      updatedAccounts[editIndex] = formData;
      saveBankAccounts(updatedAccounts);
    }
    
    setEditingAccount(null);
    setFormData({ bank: "", accountNumber: "", accountName: "", code: "" });
    setIsEditModalOpen(false);
    
    toast({
      title: "Berhasil",
      description: "Rekening bank berhasil diperbarui",
    });
  };

  const handleDeleteAccount = (index: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus rekening ini?")) {
      const updatedAccounts = bankAccounts.filter((_, i) => i !== index);
      saveBankAccounts(updatedAccounts);
      
      toast({
        title: "Berhasil",
        description: "Rekening bank berhasil dihapus",
      });
    }
  };

  const openEditModal = (account: BankAccount) => {
    setEditingAccount(account);
    setFormData({
      bank: account.bank,
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      code: account.code
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ bank: "", accountNumber: "", accountName: "", code: "" });
    setEditingAccount(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center">
                <CreditCard className="mr-3 h-8 w-8 text-primary" />
                Sub Admin - Kelola Rekening Bank
              </h1>
              <p className="text-muted-foreground mt-2">
                Kelola nomor rekening bank untuk pembayaran tiket
              </p>
            </div>
            
            <div className="flex space-x-3">
            
              <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => resetForm()}>
                    <Plus className="mr-2 h-4 w-4" />
                    Tambah Rekening
                  </Button>
                </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tambah Rekening Bank Baru</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="bank">Nama Bank</Label>
                    <Input
                      id="bank"
                      value={formData.bank}
                      onChange={(e) => setFormData({...formData, bank: e.target.value})}
                      placeholder="Contoh: Bank BCA"
                      data-testid="input-bank-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="accountNumber">Nomor Rekening</Label>
                    <Input
                      id="accountNumber"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                      placeholder="Contoh: 1234567890"
                      data-testid="input-account-number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="accountName">Nama Pemegang Rekening</Label>
                    <Input
                      id="accountName"
                      value={formData.accountName}
                      onChange={(e) => setFormData({...formData, accountName: e.target.value})}
                      placeholder="Contoh: PT Tiketku Indonesia"
                      data-testid="input-account-holder"
                    />
                  </div>
                  <div>
                    <Label htmlFor="code">Kode Bank</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value})}
                      placeholder="Contoh: 014"
                      data-testid="input-bank-code"
                    />
                  </div>
                  <Button onClick={handleCreateAccount} className="w-full" data-testid="button-create-account">
                    Tambah Rekening
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
              
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="text-destructive hover:text-destructive"
              data-testid="button-subadmin-logout"
            >
              Logout
            </Button>
            </div>
          </div>

          {/* Bank Accounts List */}
          <div className="grid gap-4">
            {bankAccounts.length === 0 ? (
              <Card>
                <CardContent className="p-12">
                  <div className="text-center text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">Belum ada rekening bank</p>
                    <p className="text-sm">Tambahkan rekening bank untuk menerima pembayaran</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              bankAccounts.map((account, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-primary/10 p-3 rounded-lg">
                          <CreditCard className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{account.bank}</h3>
                          <p className="text-muted-foreground">
                            {account.accountNumber} - {account.accountName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Kode Bank: {account.code}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(account)}
                          data-testid={`button-edit-${index}`}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAccount(index)}
                          className="text-destructive hover:text-destructive"
                          data-testid={`button-delete-${index}`}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Edit Modal */}
          <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Rekening Bank</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="editBank">Nama Bank</Label>
                  <Input
                    id="editBank"
                    value={formData.bank}
                    onChange={(e) => setFormData({...formData, bank: e.target.value})}
                    placeholder="Contoh: Bank BCA"
                  />
                </div>
                <div>
                  <Label htmlFor="editAccountNumber">Nomor Rekening</Label>
                  <Input
                    id="editAccountNumber"
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                    placeholder="Contoh: 1234567890"
                  />
                </div>
                <div>
                  <Label htmlFor="editAccountName">Nama Pemegang Rekening</Label>
                  <Input
                    id="editAccountName"
                    value={formData.accountName}
                    onChange={(e) => setFormData({...formData, accountName: e.target.value})}
                    placeholder="Contoh: PT Tiketku Indonesia"
                  />
                </div>
                <div>
                  <Label htmlFor="editCode">Kode Bank</Label>
                  <Input
                    id="editCode"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="Contoh: 014"
                  />
                </div>
                <Button onClick={handleEditAccount} className="w-full">
                  Perbarui Rekening
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
}