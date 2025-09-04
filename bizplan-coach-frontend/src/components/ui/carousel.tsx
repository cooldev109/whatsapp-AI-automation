import * as React from "react"
import { ChevronLeft, ChevronRight, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface CarouselProps {
  items: React.ReactNode[]
  autoPlay?: boolean
  autoPlayInterval?: number
  showArrows?: boolean
  showDots?: boolean
  className?: string
  itemClassName?: string
  arrowClassName?: string
  dotClassName?: string
  itemsPerView?: number
  gap?: number
  responsive?: {
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  infinite?: boolean
}

export function Carousel({
  items,
  autoPlay = false,
  autoPlayInterval = 5000,
  showArrows = true,
  showDots = true,
  className,
  itemClassName,
  arrowClassName,
  dotClassName,
  itemsPerView = 1,
  gap = 0,
  responsive,
  infinite = false,
}: CarouselProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(autoPlay)
  const [touchStart, setTouchStart] = React.useState<number | null>(null)
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragStartX, setDragStartX] = React.useState(0)
  const [dragOffset, setDragOffset] = React.useState(0)
  const [currentItemsPerView, setCurrentItemsPerView] = React.useState(itemsPerView)

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50

  // Responsive breakpoints
  React.useEffect(() => {
    const updateItemsPerView = () => {
      const width = window.innerWidth
      let newItemsPerView = itemsPerView

      if (responsive) {
        if (width >= 1280 && responsive.xl) {
          newItemsPerView = responsive.xl
        } else if (width >= 1024 && responsive.lg) {
          newItemsPerView = responsive.lg
        } else if (width >= 768 && responsive.md) {
          newItemsPerView = responsive.md
        } else if (width >= 640 && responsive.sm) {
          newItemsPerView = responsive.sm
        }
      }

      setCurrentItemsPerView(newItemsPerView)
    }

    updateItemsPerView()
    window.addEventListener('resize', updateItemsPerView)
    return () => window.removeEventListener('resize', updateItemsPerView)
  }, [itemsPerView, responsive])

  const maxIndex = Math.max(0, items.length - currentItemsPerView)



  React.useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1
        if (infinite) {
          return next > maxIndex ? 0 : next
        }
        return next > maxIndex ? 0 : next
      })
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [isAutoPlaying, autoPlayInterval, maxIndex, infinite])

  const goToSlide = (index: number) => {
    if (infinite) {
      setCurrentIndex(index)
    } else {
      setCurrentIndex(Math.max(0, Math.min(index, maxIndex)))
    }
  }

  const goToPrevious = () => {
    if (infinite) {
      const newIndex = currentIndex - 1
      if (newIndex < 0) {
        setCurrentIndex(maxIndex)
      } else {
        setCurrentIndex(newIndex)
      }
    } else {
      setCurrentIndex((prev) => Math.max(0, prev - 1))
    }
  }

  const goToNext = () => {
    if (infinite) {
      const newIndex = currentIndex + 1
      if (newIndex > maxIndex) {
        setCurrentIndex(0)
      } else {
        setCurrentIndex(newIndex)
      }
    } else {
      setCurrentIndex((prev) => Math.min(maxIndex, prev + 1))
    }
  }

  const handleMouseEnter = () => {
    if (autoPlay) {
      setIsAutoPlaying(false)
    }
  }

  const handleMouseLeaveCombined = () => {
    if (autoPlay) {
      setIsAutoPlaying(true)
    }
    if (isDragging) {
      setIsDragging(false)
      setDragOffset(0)
    }
  }

  // Touch handlers for mobile
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      goToNext()
    }
    if (isRightSwipe) {
      goToPrevious()
    }
  }

  // Mouse drag handlers for desktop
  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStartX(e.clientX)
    setDragOffset(0)
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    const currentX = e.clientX
    const diff = dragStartX - currentX
    setDragOffset(diff)
  }

  const onMouseUp = () => {
    if (!isDragging) return
    
    setIsDragging(false)
    if (Math.abs(dragOffset) > minSwipeDistance) {
      if (dragOffset > 0) {
        goToNext()
      } else {
        goToPrevious()
      }
    }
    setDragOffset(0)
  }

  // Create items array for infinite scroll
  const getItemsForInfinite = () => {
    if (!infinite) return items

    // Add clones for seamless infinite scroll
    const clonedItems = [
      ...items.slice(-currentItemsPerView), // Last items at the beginning
      ...items,
      ...items.slice(0, currentItemsPerView) // First items at the end
    ]
    return clonedItems
  }

  const displayItems = getItemsForInfinite()
  const displayIndex = infinite ? currentIndex + currentItemsPerView : currentIndex

  return (
    <div
      className={cn("relative w-full", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeaveCombined}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    >
      {/* Carousel Container */}
      <div className="relative overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(calc(-${displayIndex * (100 / currentItemsPerView)}% + ${dragOffset}px))`,
            gap: `${gap}px`,
          }}
        >
          {displayItems.map((item, index) => (
            <div
              key={index}
              className={cn(
                "flex-shrink-0",
                itemClassName
              )}
              style={{
                width: `calc(${100 / currentItemsPerView}% - ${gap * (currentItemsPerView - 1) / currentItemsPerView}px)`,
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {showArrows && (items.length > currentItemsPerView || infinite) && (
        <>
          <Button
            variant="outline"
            size="icon"
            onClick={goToPrevious}
            disabled={!infinite && currentIndex === 0}
            className={cn(
              "absolute left-2 md:left-4 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm border-border/50 hover:bg-background/90 transition-all duration-200 z-10 h-8 w-8 md:h-10 md:w-10",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              arrowClassName
            )}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={goToNext}
            disabled={!infinite && currentIndex >= maxIndex}
            className={cn(
              "absolute right-2 md:right-4 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm border-border/50 hover:bg-background/90 transition-all duration-200 z-10 h-8 w-8 md:h-10 md:w-10",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              arrowClassName
            )}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </>
      )}

      {/* Dots Indicator */}
      {showDots && (items.length > currentItemsPerView || infinite) && (
        <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 flex gap-1 md:gap-2 z-10">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-200",
                index === currentIndex
                  ? "bg-primary scale-125"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50",
                dotClassName
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Progress Bar for Auto-play */}
      {autoPlay && isAutoPlaying && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-muted/20">
          <div
            className="h-full bg-primary transition-all duration-100 ease-linear"
            style={{
              width: `${((currentIndex + 1) / (maxIndex + 1)) * 100}%`,
            }}
          />
        </div>
      )}
    </div>
  )
}

// Specialized Testimonial Carousel Component
interface Testimonial {
  name: string
  role: string
  content: string
  rating: number
  avatar?: string
  company?: string
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[]
  autoPlay?: boolean
  autoPlayInterval?: number
  className?: string
  itemsPerView?: number
  responsive?: {
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  infinite?: boolean
}

export function TestimonialCarousel({
  testimonials,
  autoPlay = true,
  autoPlayInterval = 6000,
  className,
  itemsPerView = 1,
  responsive = {
    sm: 1,
    md: 1,
    lg: 2,
    xl: 2
  },
  infinite = true,
}: TestimonialCarouselProps) {
  const testimonialItems = testimonials.map((testimonial, index) => (
    <div key={index} className="p-4 md:p-8 text-center h-full">
      {/* Rating Stars */}
      <div className="flex justify-center gap-1 mb-4 md:mb-6">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <svg
            key={i}
            className="w-4 h-4 md:w-5 md:h-5 fill-primary text-primary"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>

      {/* Quote */}
      <blockquote className="text-sm md:text-lg text-foreground mb-6 md:mb-8 leading-relaxed">
        "{testimonial.content}"
      </blockquote>

      {/* Author Info */}
      <div className="flex flex-col items-center">
        {testimonial.avatar && (
          <img
            src={testimonial.avatar}
            alt={testimonial.name}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full mb-3 object-cover"
            loading="lazy"
          />
        )}
        <p className="font-semibold text-foreground text-sm md:text-lg">
          {testimonial.name}
        </p>
        <p className="text-muted-foreground text-xs md:text-sm">
          {testimonial.role}
          {testimonial.company && (
            <span className="text-primary font-medium"> • {testimonial.company}</span>
          )}
        </p>
      </div>
    </div>
  ))

  return (
    <Carousel
      items={testimonialItems}
      autoPlay={autoPlay}
      autoPlayInterval={autoPlayInterval}
      showArrows={true}
      showDots={true}
      itemsPerView={itemsPerView}
      responsive={responsive}
      infinite={infinite}
      gap={16}
      className={cn("max-w-4xl mx-auto", className)}
      itemClassName="bg-background rounded-lg shadow-large"
      arrowClassName="bg-background/90 hover:bg-background shadow-lg"
      dotClassName="w-2 h-2 md:w-3 md:h-3"
    />
  )
}
