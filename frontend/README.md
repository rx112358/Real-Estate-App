# 🏠 Real Estate Platform - Frontend

A modern, clean, and responsive Next.js frontend for browsing and filtering real estate properties. Built with Tailwind CSS for a trendy design.

## Features

- **Property Listings**: Browse properties with minimal information cards
- **Advanced Filters**: Filter by price, distance, furnishing, amenities, and more
- **Property Details Modal**: Pop-over with full property information and image gallery
- **Responsive Design**: Mobile-first approach works on all devices
- **Modern UI**: Clean, minimalist design with smooth interactions
- **Real-time Filtering**: See results update as you adjust filters

## Design Highlights

- **Color Scheme**: Blue primary colors for a modern look
- **Typography**: Clear hierarchy with readable fonts
- **Spacing**: Generous padding and margins for breathing room
- **Animations**: Smooth transitions and hover effects
- **Accessibility**: Semantic HTML and keyboard navigation

## Project Structure

```
frontend/
├── app/
│   ├── layout.js            # Root layout component
│   ├── page.js              # Home page
│   └── globals.css          # Global styles
├── components/
│   ├── Header.js            # Top navigation
│   ├── Footer.js            # Bottom section
│   ├── PropertyCard.js      # Property listing card
│   ├── PropertyModal.js     # Property details modal
│   └── FilterSidebar.js     # Filter options
├── public/                  # Static assets
├── next.config.js           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
└── package.json             # Dependencies
```

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm start
```

## Components

### PropertyCard
Displays a compact property preview with key information.

**Props:**
- `property`: Property object
- `onCardClick`: Callback when card is clicked

### PropertyModal
Shows full property details in a modal overlay.

**Props:**
- `property`: Property object
- `isOpen`: Boolean to control visibility
- `onClose`: Callback to close modal

### FilterSidebar
Advanced filtering options for properties.

**Props:**
- `onFilterChange`: Callback with filter data

**Filters:**
- Price range
- Distance
- Number of rooms
- Furnishing type
- Property type (bachelor/family)
- Society type (gated/standalone)
- Security deposit
- Amenities (multi-select)

### Header
Navigation and branding.

### Footer
Links and contact information.

## Filter Options

```javascript
{
  minPrice: number,           // Minimum price
  maxPrice: number,           // Maximum price
  maxDistance: number,        // Distance in km
  furnishing: string,         // 'furnished', 'semi-furnished', 'unfurnished'
  propertyType: string,       // 'bachelor', 'family'
  rooms: number,              // Number of rooms
  gatedSociety: boolean,      // Gated or standalone
  minDeposit: number,         // Minimum security deposit
  maxDeposit: number,         // Maximum security deposit
  amenities: string[]         // Array of amenities
}
```

## Property Data Structure

```javascript
{
  id: number,
  title: string,
  location: string,
  price: number,
  distance: number,
  furnishing: string,
  propertyType: string,
  rooms: number,
  gatedSociety: boolean,
  amenities: string[],
  securityDeposit: number,
  description: string,
  owner_id: number,
  pictures: string[],         // Max 20 pictures
  created_at: string,
  updated_at: string
}
```

## Styling

This project uses **Tailwind CSS** for styling. Customizations can be made in `tailwind.config.js`.

### Color Palette
- Primary: `#2563eb` (Blue)
- Secondary: `#1e40af` (Dark Blue)
- Light: `#f3f4f6` (Gray)

### Responsive Breakpoints
- Mobile: Default
- Tablet: `md` (768px+)
- Desktop: `lg` (1024px+)

## Integration with Backend

To connect to the backend API:

1. Update the API base URL in your components:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

2. Replace mock data in `app/page.js` with API calls:
```javascript
const response = await fetch(`${API_BASE_URL}/properties/Bangalore`);
const data = await response.json();
```

## Future Enhancements

- [ ] Backend API integration
- [ ] User authentication
- [ ] Favorites/wishlist
- [ ] Advanced search with maps
- [ ] Image lazy loading
- [ ] Dark mode
- [ ] Property comparison
- [ ] Owner contact integration

## Performance

- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Built-in Next.js image optimization
- **CSS Optimization**: Tailwind's purge reduces CSS file size
- **Responsive**: Mobile-first design reduces unnecessary rendering

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
