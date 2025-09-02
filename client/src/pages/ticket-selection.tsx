import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Calendar, Clock, Users } from "lucide-react";
import { Event } from "@shared/schema";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Link } from "wouter";

// Tipe kursi dan harga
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

// Layout kursi sederhana
const seatLayout = [
  ['VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP'],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G'],
  ['G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G'],
  ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
];

export default function TicketSelection() {
  const [match, params] = useRoute("/ticket-selection/:eventId");
  const [selectedTicketType, setSelectedTicketType] = useState<string>("");
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  if (!match || !params?.eventId) {
    return <div>Event tidak ditemukan</div>;
  }

  const event = events?.find(e => e.id === params.eventId);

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

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Event tidak ditemukan</h1>
          <Link href="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    );
  }

  const selectedTicket = ticketTypes.find(t => t.id === selectedTicketType);
  const totalPrice = selectedTicket ? selectedTicket.basePrice * quantity : 0;

  const getSeatColor = (seatType: string) => {
    switch(seatType) {
      case 'VIP': return 'bg-purple-500 hover:bg-purple-600';
      case 'P': return 'bg-gray-500 hover:bg-gray-600';  
      case 'G': return 'bg-yellow-500 hover:bg-yellow-600';
      case 'S': return 'bg-blue-500 hover:bg-blue-600';
      default: return 'bg-gray-300';
    }
  };

  const getSeatTypeFromCode = (code: string) => {
    switch(code) {
      case 'VIP': return 'vip';
      case 'P': return 'platinum';
      case 'G': return 'gold'; 
      case 'S': return 'silver';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header dengan info event */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
          </Link>
          
          <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white rounded-lg p-6">
            <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
            <div className="grid md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(event.date).toLocaleDateString('id-ID', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{event.duration} jam</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{event.maxAttendees?.toLocaleString('id-ID')} orang</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Pilihan Harga Tiket */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Pilih Kategori Tiket</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {ticketTypes.map((ticket) => (
                    <div
                      key={ticket.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedTicketType === ticket.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-gray-200 hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedTicketType(ticket.id)}
                      data-testid={`ticket-${ticket.id}`}
                    >
                      <div className={`text-white text-center py-2 px-4 rounded-md mb-3 ${ticket.color}`}>
                        <span className="font-bold">{ticket.name}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{ticket.description}</p>
                      <p className="text-xl font-bold text-primary">
                        Rp {ticket.basePrice.toLocaleString('id-ID')}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Layout Kursi */}
            {selectedTicketType && (
              <Card>
                <CardHeader>
                  <CardTitle>Pilih Kursi</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Klik kursi untuk memilih (maksimal {quantity} kursi)
                  </p>
                </CardHeader>
                <CardContent>
                  {/* Panggung */}
                  <div className="bg-gradient-to-r from-gray-200 to-gray-300 text-center py-3 mb-6 rounded-lg">
                    <span className="font-bold text-gray-600">🎭 PANGGUNG 🎭</span>
                  </div>
                  
                  {/* Layout kursi */}
                  <div className="space-y-2">
                    {seatLayout.map((row, rowIndex) => (
                      <div key={rowIndex} className="flex justify-center gap-1">
                        {row.map((seat, seatIndex) => {
                          const seatId = `${rowIndex}-${seatIndex}`;
                          const seatType = getSeatTypeFromCode(seat);
                          const isSelected = selectedSeats.includes(seatId);
                          const isAvailable = seatType === selectedTicketType;
                          
                          return (
                            <button
                              key={seatId}
                              disabled={!isAvailable}
                              className={`w-8 h-8 text-xs font-bold rounded text-white transition-all ${
                                !isAvailable 
                                  ? 'bg-gray-300 cursor-not-allowed' 
                                  : isSelected
                                  ? 'bg-green-500 transform scale-110' 
                                  : getSeatColor(seat)
                              }`}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedSeats(prev => prev.filter(s => s !== seatId));
                                } else if (selectedSeats.length < quantity) {
                                  setSelectedSeats(prev => [...prev, seatId]);
                                }
                              }}
                              data-testid={`seat-${seatId}`}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center gap-6 mt-6 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-purple-500 rounded"></div>
                      <span>VIP</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-gray-500 rounded"></div>
                      <span>Platinum</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                      <span>Gold</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-blue-500 rounded"></div>
                      <span>Silver</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span>Dipilih</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ringkasan Pemesanan */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Pemesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Jumlah tiket */}
                <div>
                  <label className="text-sm font-medium">Jumlah Tiket</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      data-testid="button-decrease-quantity"
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-bold">{quantity}</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setQuantity(Math.min(4, quantity + 1))}
                      disabled={quantity >= 4}
                      data-testid="button-increase-quantity"
                    >
                      +
                    </Button>
                  </div>
                </div>

                {/* Detail pesanan */}
                {selectedTicket && (
                  <>
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{selectedTicket.name}</span>
                        <Badge className={selectedTicket.color}>
                          {selectedTicket.name}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {selectedTicket.description}
                      </p>
                      <div className="flex justify-between">
                        <span>Harga per tiket:</span>
                        <span>Rp {selectedTicket.basePrice.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Jumlah:</span>
                        <span>{quantity} tiket</span>
                      </div>
                      {selectedSeats.length > 0 && (
                        <div className="flex justify-between">
                          <span>Kursi dipilih:</span>
                          <span>{selectedSeats.length}</span>
                        </div>
                      )}
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-primary">
                          Rp {totalPrice.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>

                    <Link 
                      href={selectedSeats.length === quantity ? 
                        `/checkout/${params.eventId}?ticketType=${selectedTicketType}&quantity=${quantity}&seats=${selectedSeats.join(',')}&totalPrice=${totalPrice}` 
                        : '#'
                      }
                      className="w-full"
                    >
                      <Button 
                        className="w-full" 
                        size="lg"
                        disabled={selectedSeats.length !== quantity}
                        data-testid="button-proceed-payment"
                      >
                        {selectedSeats.length !== quantity 
                          ? `Pilih ${quantity - selectedSeats.length} kursi lagi`
                          : 'Lanjut ke Pembayaran'
                        }
                      </Button>
                    </Link>
                  </>
                )}

                {!selectedTicketType && (
                  <p className="text-center text-muted-foreground py-8">
                    Pilih kategori tiket terlebih dahulu
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}