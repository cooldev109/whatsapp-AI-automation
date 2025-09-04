import { TestimonialCarousel } from "@/components/ui/carousel"

export interface Testimonial {
  name: string
  role: string
  content: string
  rating: number
  avatar?: string
  company?: string
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[]
  title?: string
  subtitle?: string
  autoPlay?: boolean
  autoPlayInterval?: number
  itemsPerView?: number
  responsive?: {
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  infinite?: boolean
  className?: string
  showSectionHeader?: boolean
}

export function TestimonialsSection({
  testimonials,
  title = "What Our Users Say",
  subtitle = "Real success stories from entrepreneurs who launched with our AI guidance",
  autoPlay = true,
  autoPlayInterval = 6000,
  itemsPerView = 1,
  responsive = {
    sm: 1,
    md: 1,
    lg: 2,
    xl: 2
  },
  infinite = true,
  className,
  showSectionHeader = true,
}: TestimonialsSectionProps) {
  return (
    <section className={`py-12 md:py-20 bg-muted/30 ${className || ""}`}>
      <div className="container mx-auto px-4">
        {showSectionHeader && (
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {title}
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {subtitle}
            </p>
          </div>
        )}

        <TestimonialCarousel
          testimonials={testimonials}
          autoPlay={autoPlay}
          autoPlayInterval={autoPlayInterval}
          itemsPerView={itemsPerView}
          responsive={responsive}
          infinite={infinite}
        />
      </div>
    </section>
  )
}

// Pre-configured testimonials data
export const defaultTestimonials: Testimonial[] = [
  {
    name: "Sarah Chen",
    role: "Founder",
    company: "TechStart",
    content: "The AI consultant helped me refine my business model and secure my first round of funding. The WhatsApp integration made it so convenient! I went from idea to funded startup in just 3 months.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Marcus Johnson",
    role: "Restaurant Owner",
    company: "Urban Bites",
    content: "From menu planning to marketing strategy, the AI guidance was invaluable. My restaurant is now thriving thanks to the detailed business plan. Revenue increased by 40% in the first quarter!",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Elena Rodriguez",
    role: "E-commerce Entrepreneur",
    company: "StyleHub",
    content: "The step-by-step guidance and real-time support helped me launch my online store faster than I ever imagined possible. The AI insights on market trends were game-changing.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "David Kim",
    role: "Consultant",
    company: "Growth Partners",
    content: "As a business consultant, I recommend BizPlan Coach to all my clients. The AI-powered insights and comprehensive planning tools are unmatched in the market.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Amanda Foster",
    role: "Startup Founder",
    company: "GreenTech Solutions",
    content: "The financial planning tools and market analysis features helped me create a compelling pitch deck that secured $500K in seed funding. Absolutely incredible platform!",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face"
  }
]

// Compact testimonials component for smaller spaces
export function CompactTestimonials({
  testimonials,
  autoPlay = true,
  autoPlayInterval = 4000,
  infinite = true,
  className,
}: {
  testimonials: Testimonial[]
  autoPlay?: boolean
  autoPlayInterval?: number
  infinite?: boolean
  className?: string
}) {
  return (
    <div className={className}>
      <TestimonialCarousel
        testimonials={testimonials}
        autoPlay={autoPlay}
        autoPlayInterval={autoPlayInterval}
        itemsPerView={1}
        infinite={infinite}
      />
    </div>
  )
}

// Multi-view testimonials for larger screens
export function MultiViewTestimonials({
  testimonials,
  autoPlay = true,
  autoPlayInterval = 5000,
  infinite = true,
  className,
}: {
  testimonials: Testimonial[]
  autoPlay?: boolean
  autoPlayInterval?: number
  infinite?: boolean
  className?: string
}) {
  return (
    <div className={className}>
      <TestimonialCarousel
        testimonials={testimonials}
        autoPlay={autoPlay}
        autoPlayInterval={autoPlayInterval}
        itemsPerView={2}
        infinite={infinite}
      />
    </div>
  )
} 