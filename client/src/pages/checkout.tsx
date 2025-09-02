import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MapPin, Clock, Users, CreditCard, Copy, Check, Upload } from "lucide-react";
import { Event } from "@shared/schema";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Link } from "wouter";
import { PaymentProofUploader } from "@/components/PaymentProofUploader";

interface CheckoutData {
  eventId: string;
  ticketType: string;
  quantity: number;
  selectedSeats: string[];
  totalPrice: number;
}

interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
  code: string;
}

const ticketTypes = [
  {
    id: "vip",
    name: "VIP",
    description: "Akses backstage, meet & greet, merchandise eksklusif",
    basePrice: 2500000,
    color: "bg-gradient-to-r from-purple-500 to-pink-500"
  },
  {
    id: "platinum", 
    name: "Platinum",
    description: "Kursi terdepan dengan view terbaik ke panggung",
    basePrice: 1800000,
    color: "bg-gradient-to-r from-gray-400 to-gray-600"
  },
  {
    id: "gold",
    name: "Gold", 
    description: "Kursi premium dengan view sangat baik",
    basePrice: 1200000,
    color: "bg-gradient-to-r from-yellow-400 to-yellow-600"
  },
  {
    id: "silver",
    name: "Silver",
    description: "Kursi standar dengan view yang baik", 
    basePrice: 800000,
    color: "bg-gradient-to-r from-blue-400 to-blue-600"
  }
];


export default function Checkout() {
  const [match, params] = useRoute("/checkout/:eventId");
  const [location] = useLocation();
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [copiedField, setCopiedField] = useState<string>("");
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "waiting_proof" | "proof_uploaded" | "confirmed">("pending");
  const [orderId, setOrderId] = useState<string>("");
  const [proofUploadURL, setProofUploadURL] = useState<string>("");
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

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  useEffect(() => {
    // Load bank accounts from localStorage (set by admin)
    const savedBankAccounts = localStorage.getItem('bankAccounts');
    if (savedBankAccounts) {
      setBankAccounts(JSON.parse(savedBankAccounts));
    }
  }, []);

  useEffect(() => {
    // Parse URL parameters untuk mendapatkan data checkout
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = params?.eventId;
    const ticketType = urlParams.get('ticketType');
    const quantity = parseInt(urlParams.get('quantity') || '1');
    const seats = urlParams.get('seats')?.split(',').filter(s => s.length > 0) || [];
    const price = parseInt(urlParams.get('totalPrice') || '0');

    console.log('Checkout Debug:', { eventId, ticketType, quantity, seats, price, urlParams: Object.fromEntries(urlParams) });

    if (eventId && ticketType && price > 0) {
      setCheckoutData({
        eventId,
        ticketType,
        quantity,
        selectedSeats: seats,
        totalPrice: price
      });
      
      // Generate Order ID hanya sekali
      if (!orderId) {
        const newOrderId = `TKT${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
        setOrderId(newOrderId);
      }
    }
  }, [location, params, orderId]);

  if (!match || !params?.eventId) {
    return <div>Checkout tidak valid</div>;
  }

  const event = events?.find(e => e.id === params.eventId);
  const selectedTicket = checkoutData ? ticketTypes.find(t => t.id === checkoutData.ticketType) : null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center items-center min-h-[50vh]">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (!event || !checkoutData || !selectedTicket) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Data checkout tidak valid</h1>
          <Link href="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    );
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const handleTransferDone = () => {
    setPaymentStatus("waiting_proof");
  };

  const handleProofUploaded = (uploadURL: string) => {
    setProofUploadURL(uploadURL);
    setPaymentStatus("proof_uploaded");
  };

  const handleFinalConfirmation = () => {
    setPaymentStatus("confirmed");
  };

  const handleUploadError = (error: string) => {
    console.error("Upload error:", error);
    // You could show a toast notification here
  };

  // Order ID sudah di-generate di useEffect

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href={`/ticket-selection/${event.id}`}>
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Pemilihan Tiket
            </Button>
          </Link>
          
          <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white rounded-lg p-6">
            <h1 className="text-3xl font-bold mb-2">Checkout Pesanan</h1>
            <p className="opacity-90">Selesaikan pembayaran untuk mengkonfirmasi tiket Anda</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Detail Pesanan */}
          <div className="lg:col-span-2 space-y-6">
            {/* Info Event */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Event</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold">{event.title}</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>{new Date(event.date).toLocaleDateString('id-ID', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>{event.duration} jam</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" />
                      <span>{event.maxAttendees?.toLocaleString('id-ID')} orang</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Tiket */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Tiket</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Kategori Tiket</span>
                    <Badge className={selectedTicket.color}>
                      {selectedTicket.name}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Jumlah Tiket</span>
                    <span>{checkoutData.quantity} tiket</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Kursi yang Dipilih</span>
                    <span>{checkoutData.selectedSeats.length} kursi</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Harga per Tiket</span>
                    <span>Rp {selectedTicket.basePrice.toLocaleString('id-ID')}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between font-bold text-lg">
                    <span>Total Pembayaran</span>
                    <span className="text-primary">Rp {checkoutData.totalPrice.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Detail Rekening Bank */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Transfer Bank
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Silakan transfer ke salah satu rekening berikut dengan jumlah yang tepat:
                </p>
                
                <div className="space-y-4">
                  {bankAccounts.map((bank, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-lg">{bank.bank}</h4>
                        <span className="text-sm text-muted-foreground">Kode: {bank.code}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Nomor Rekening:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold">{bank.accountNumber}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(bank.accountNumber, `account-${index}`)}
                              data-testid={`button-copy-account-${index}`}
                            >
                              {copiedField === `account-${index}` ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Nama Penerima:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{bank.accountName}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(bank.accountName, `name-${index}`)}
                              data-testid={`button-copy-name-${index}`}
                            >
                              {copiedField === `name-${index}` ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Jumlah Transfer:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-primary">Rp {checkoutData.totalPrice.toLocaleString('id-ID')}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(checkoutData.totalPrice.toString(), `amount-${index}`)}
                              data-testid={`button-copy-amount-${index}`}
                            >
                              {copiedField === `amount-${index}` ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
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

          {/* Ringkasan & Konfirmasi */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-sm text-blue-600 mb-2">Order ID</div>
                  <div className="font-mono font-bold">{orderId}</div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Event:</span>
                    <span className="font-medium text-right max-w-[150px] truncate">{event.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kategori:</span>
                    <span className="font-medium">{selectedTicket.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah:</span>
                    <span className="font-medium">{checkoutData.quantity} tiket</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kursi:</span>
                    <span className="font-medium">{checkoutData.selectedSeats.length}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-primary">Rp {checkoutData.totalPrice.toLocaleString('id-ID')}</span>
                </div>

                {paymentStatus === "pending" && (
                  <div className="space-y-3">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <p className="text-xs text-yellow-600">
                        Setelah melakukan transfer, klik tombol konfirmasi di bawah ini
                      </p>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      size="lg"
                      onClick={handleTransferDone}
                      data-testid="button-transfer-done"
                    >
                      Saya Sudah Transfer
                    </Button>
                  </div>
                )}

                {paymentStatus === "waiting_proof" && (
                  <div className="space-y-3">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-600">
                        Upload bukti transfer untuk mempercepat verifikasi pembayaran
                      </p>
                    </div>
                    
                    <PaymentProofUploader
                      onComplete={handleProofUploaded}
                      onError={handleUploadError}
                    />
                  </div>
                )}

                {paymentStatus === "proof_uploaded" && (
                  <div className="space-y-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-xs text-green-600">
                        ✅ Bukti transfer berhasil diupload
                      </p>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      size="lg"
                      onClick={handleFinalConfirmation}
                      data-testid="button-final-confirmation"
                    >
                      Konfirmasi Pesanan
                    </Button>
                  </div>
                )}

                {paymentStatus === "confirmed" && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <Check className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-green-600 font-medium">Pesanan Dikonfirmasi!</p>
                    <p className="text-xs text-green-600 mt-1">
                      Tim kami akan memverifikasi pembayaran dalam 1x24 jam. Tiket akan dikirim via email.
                    </p>
                  </div>
                )}

                <div className="bg-gray-50 border rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">
                    💡 <strong>Tips:</strong> Simpan Order ID untuk referensi. Tiket akan dikirim via email setelah pembayaran dikonfirmasi.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}