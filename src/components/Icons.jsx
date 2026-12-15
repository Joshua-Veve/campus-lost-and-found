import {
  AlertCircle,
  Archive,
  ArrowLeft,
  ArrowRight,
  Backpack,
  BookOpen,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Flag,
  Folder,
  Home,
  KeyRound,
  Laptop,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';

// Wrapper around lucide-react icons; decorative by default (aria-hidden="true").
export function Icon({ name, size = 20, strokeWidth = 1.9, className = '' }) {
  const props = {
    size,
    strokeWidth,
    'aria-hidden': 'true',
    className,
  };

  switch (name) {
    case 'home':
      return <Home {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'grid':
      return <LayoutGrid {...props} />;
    case 'folder':
      return <Folder {...props} />;
    case 'message':
      return <MessageSquare {...props} />;
    case 'plus':
      return <Plus {...props} />;
    case 'laptop':
      return <Laptop {...props} />;
    case 'badge':
      return <CreditCard {...props} />;
    case 'key':
      return <KeyRound {...props} />;
    case 'bag':
      return <Backpack {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'shirt':
      return <Shirt {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    case 'box':
      return <Package {...props} />;
    case 'alert-circle':
      return <AlertCircle {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'check-circle':
      return <CheckCircle2 {...props} />;
    case 'map-pin':
      return <MapPin {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'edit':
      return <Pencil {...props} />;
    case 'trash':
      return <Trash2 {...props} />;
    case 'send':
      return <Send {...props} />;
    case 'arrow-left':
      return <ArrowLeft {...props} />;
    case 'arrow-right':
      return <ArrowRight {...props} />;
    case 'logout':
      return <LogOut {...props} />;
    case 'wifi-off':
      return <WifiOff {...props} />;
    case 'eye':
      return <Eye {...props} />;
    case 'eye-off':
      return <EyeOff {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'filter':
      return <SlidersHorizontal {...props} />;
    case 'x':
      return <X {...props} />;
    case 'building':
      return <Building2 {...props} />;
    case 'flag':
      return <Flag {...props} />;
    case 'share':
      return <Share2 {...props} />;
    case 'copy':
      return <Copy {...props} />;
    case 'rotate':
      return <RotateCcw {...props} />;
    case 'archive':
      return <Archive {...props} />;
    default:
      return <Package {...props} />;
  }
}
