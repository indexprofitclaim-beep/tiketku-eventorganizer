import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Edit, Plus, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export default function SubAdmin() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [formData, setFormData] = useState({
    bankName: "",
    accountNumber: "",
    accountHolder: ""
  });
  const { toast } = useToast();

  // Load bank accounts from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("bankAccounts");
    if (stored) {
      try {
        setBankAccounts(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading bank accounts:", error);
      }
    }
  }, []);

  // Save bank accounts to localStorage
  const saveBankAccounts = (accounts: BankAccount[]) => {
    localStorage.setItem("bankAccounts", JSON.stringify(accounts));
    setBankAccounts(accounts);
  };

  const handleCreateAccount = () => {
    if (!formData.bankName || !formData.accountNumber || !formData.accountHolder) {
      toast({
        title: "Error",
        description: "Semua field harus diisi",
        variant: "destructive",
      });
      return;
    }

    const newAccount: BankAccount = {
      id: Date.now().toString(),
      ...formData
    };

    const updatedAccounts = [...bankAccounts, newAccount];
    saveBankAccounts(updatedAccounts);
    
    setFormData({ bankName: "", accountNumber: "", accountHolder: "" });
    setIsCreateModalOpen(false);
    
    toast({
      title: "Berhasil",
      description: "Rekening bank berhasil ditambahkan",
    });
  };

  const handleEditAccount = () => {
    if (!editingAccount || !formData.bankName || !formData.accountNumber || !formData.accountHolder) {
      toast({
        title: "Error",
        description: "Semua field harus diisi",
        variant: "destructive",
      });
      return;
    }

    const updatedAccounts = bankAccounts.map(account =>
      account.id === editingAccount.id ? { ...account, ...formData } : account
    );
    
    saveBankAccounts(updatedAccounts);
    
    setEditingAccount(null);
    setFormData({ bankName: "", accountNumber: "", accountHolder: "" });
    setIsEditModalOpen(false);
    
    toast({
      title: "Berhasil",
      description: "Rekening bank berhasil diperbarui",
    });
  };

  const handleDeleteAccount = (accountId: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus rekening ini?")) {
      const updatedAccounts = bankAccounts.filter(account => account.id !== accountId);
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
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountHolder: account.accountHolder
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ bankName: "", accountNumber: "", accountHolder: "" });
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
                    <Label htmlFor="bankName">Nama Bank</Label>
                    <Input
                      id="bankName"
                      value={formData.bankName}
                      onChange={(e) => setFormData({...formData, bankName: e.target.value})}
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
                    <Label htmlFor="accountHolder">Nama Pemegang Rekening</Label>
                    <Input
                      id="accountHolder"
                      value={formData.accountHolder}
                      onChange={(e) => setFormData({...formData, accountHolder: e.target.value})}
                      placeholder="Contoh: PT Tiketku Indonesia"
                      data-testid="input-account-holder"
                    />
                  </div>
                  <Button onClick={handleCreateAccount} className="w-full" data-testid="button-create-account">
                    Tambah Rekening
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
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
              bankAccounts.map((account) => (
                <Card key={account.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-primary/10 p-3 rounded-lg">
                          <CreditCard className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{account.bankName}</h3>
                          <p className="text-muted-foreground">
                            {account.accountNumber} - {account.accountHolder}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(account)}
                          data-testid={`button-edit-${account.id}`}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAccount(account.id)}
                          className="text-destructive hover:text-destructive"
                          data-testid={`button-delete-${account.id}`}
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
                  <Label htmlFor="editBankName">Nama Bank</Label>
                  <Input
                    id="editBankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData({...formData, bankName: e.target.value})}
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
                  <Label htmlFor="editAccountHolder">Nama Pemegang Rekening</Label>
                  <Input
                    id="editAccountHolder"
                    value={formData.accountHolder}
                    onChange={(e) => setFormData({...formData, accountHolder: e.target.value})}
                    placeholder="Contoh: PT Tiketku Indonesia"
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