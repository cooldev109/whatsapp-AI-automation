# BizPlan Coach

A comprehensive business planning platform that combines AI-powered guidance with WhatsApp integration to help entrepreneurs build, refine, and execute their business strategies.

![BizPlan Coach](https://img.shields.io/badge/BizPlan-Coach-blue?style=for-the-badge&logo=lightbulb)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.4.1-646CFF?style=for-the-badge&logo=vite)

## 🚀 Features

- **AI-Powered Business Plan Builder** - Create comprehensive business plans with intelligent guidance
- **WhatsApp Integration** - 24/7 access to your personal AI business consultant via WhatsApp
- **Financial Planning Tools** - Expert guidance on financial planning and market analysis
- **Marketing Strategy Support** - Get help with growth strategies and market positioning
- **Interactive Dashboard** - Track your progress and manage your business planning journey
- **Secure Authentication** - Protected user accounts with secure login system

## 🛠️ Tech Stack

- **Frontend Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.1
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack Query for server state
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with custom styling
- **Icons**: Lucide React
- **Charts**: Recharts for data visualization

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** or **bun** package manager

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd bizplan-coach-frontend
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Or using bun:
```bash
bun install
```

### 3. Start Development Server

```bash
npm run dev
```

Or with bun:
```bash
bun dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   └── ui/             # shadcn/ui components
├── pages/              # Application pages
│   ├── Index.tsx       # Landing page
│   ├── LoginPage.tsx   # Authentication
│   ├── DashboardPage.tsx # User dashboard
│   ├── CheckoutPage.tsx # Payment/registration
│   └── SuccessPage.tsx # Success confirmation
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configurations
├── assets/             # Static assets (images, etc.)
└── App.tsx             # Main application component
```

## 🏗️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=your_api_url_here
VITE_WHATSAPP_API_KEY=your_whatsapp_api_key
```

### Tailwind CSS

The project uses Tailwind CSS with custom configuration. See `tailwind.config.ts` for theme customization.

## 🎨 UI Components

This project uses shadcn/ui components built on top of Radix UI primitives. All components are located in `src/components/ui/` and can be customized through the `components.json` configuration file.

## 📱 Pages Overview

- **Landing Page** (`/`) - Marketing page with features, testimonials, and call-to-action
- **Login** (`/login`) - User authentication
- **Dashboard** (`/dashboard`) - Main user interface for business planning
- **Checkout** (`/checkout`) - Payment and registration flow
- **Success** (`/success`) - Confirmation page after successful registration

## 🔒 Security

- Form validation using Zod schemas
- Secure authentication flow
- Protected routes for authenticated users
- Input sanitization and validation

## 🚀 Deployment

### Using Lovable (Recommended)

1. Click on **Share → Publish**
2. Your application will be deployed automatically

### Manual Deployment

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your preferred hosting platform:
   - Vercel
   - Netlify
   - AWS S3
   - GitHub Pages

### Custom Domain

To connect a custom domain:
1. Navigate to **Project → Settings → Domains**
2. Click **Connect Domain**
3. Follow the DNS configuration instructions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Lovable Docs](https://docs.lovable.dev)
- **Issues**: Create an issue in this repository
- **Community**: Join our community discussions

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev) - AI-powered development platform
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)

---

**Made with ❤️ by the BizPlan Coach team**
