# NutriTrack 🌱

A premium health and nutrition tracking app that makes healthy eating effortless through AI-powered food logging, beautiful design, and personalized insights.

## 🎯 Core Features

- **AI Food Recognition**: Snap photos of your meals for instant nutritional analysis
- **Voice Logging**: Quick voice commands for effortless food entry
- **Beautiful Design**: Clean, calming interface that you'll love using daily
- **Personalized Insights**: Smart recommendations based on your goals and habits
- **Holistic Health**: Track nutrition, water, weight, and more in one place

## 🚀 Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Custom component library with Framer Motion
- **PWA**: Progressive Web App capabilities with offline support
- **Code Quality**: ESLint, Prettier, and comprehensive TypeScript config

## 📱 Design System

Our design system features:
- Soft, calming color palette (greens, blues, warm neutrals)
- Modern typography with Inter font family
- 4px spacing system for perfect alignment
- Smooth animations and micro-interactions
- Full dark mode with OLED-friendly colors
- Premium quality matching Stripe, Linear, and Notion

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nutri-track
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is formatted
- `npm run type-check` - Run TypeScript type checking
- `npm run clean` - Clean build artifacts and cache

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/
│   └── ui/                 # Reusable UI components
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities and configurations
│   ├── design-system.ts    # Design tokens and theme
│   ├── utils.ts            # Helper functions
│   └── cn.ts               # className utility
├── services/               # API integrations
├── types/                  # TypeScript type definitions
└── constants/              # App constants and config
```

## 🎨 Design Tokens

The design system includes:
- **Colors**: Primary (green), Secondary (blue), Neutral (warm grays)
- **Typography**: Font sizes, weights, and line heights
- **Spacing**: 4px base unit scaling system
- **Animations**: Smooth transitions and micro-interactions
- **Breakpoints**: Mobile-first responsive design

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with:

```env
# App Configuration
NEXT_PUBLIC_APP_NAME=NutriTrack
NEXT_PUBLIC_APP_URL=http://localhost:3000

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api
API_SECRET_KEY=your-secret-key

# Database
DATABASE_URL=your-database-url

# Authentication
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000

# External Services
OPENAI_API_KEY=your-openai-key
FOOD_API_KEY=your-food-database-key
```

## 🏗️ Development Guidelines

### Code Quality

- Use TypeScript strictly - no `any` types
- Follow the established component patterns
- Use the design system tokens consistently
- Write meaningful commit messages
- Add tests for new features

### Component Development

- Use the custom design system
- Implement proper accessibility (WCAG 2.1 AA)
- Add loading and error states
- Support both light and dark themes
- Ensure 44px minimum touch targets on mobile

### Performance

- Optimize images with Next.js Image component
- Use dynamic imports for code splitting
- Implement proper caching strategies
- Monitor Core Web Vitals
- Test on various devices and connections

## 📱 PWA Features

- Offline functionality
- App-like experience
- Push notifications
- Background sync
- Add to home screen

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary and confidential.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Contact the development team
- Check the project wiki for documentation

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS