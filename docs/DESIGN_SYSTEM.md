# Design System - 3D Printed Products E-Commerce Website

## 1. Design Philosophy

### 1.1 Brand Identity
- **Modern & Technical**: Clean, precise design reflecting the precision of 3D printing
- **Innovation-Focused**: Forward-thinking aesthetic showcasing cutting-edge technology
- **User-Centric**: Intuitive interfaces that make complex customization simple
- **Trust & Quality**: Professional appearance building confidence in product quality

### 1.2 Design Principles
1. **Clarity**: Every element serves a purpose and communicates clearly
2. **Consistency**: Unified experience across all touchpoints
3. **Accessibility**: Inclusive design for all users
4. **Performance**: Optimized for fast loading and smooth interactions
5. **Scalability**: Flexible system that grows with the business

## 2. Color Palette

### 2.1 Primary Colors
```css
/* Primary Brand Colors */
--primary-blue: #2563EB;        /* Main brand color - trust, technology */
--primary-blue-light: #3B82F6;  /* Hover states, accents */
--primary-blue-dark: #1D4ED8;   /* Active states, emphasis */

/* Secondary Colors */
--secondary-orange: #F97316;     /* CTAs, highlights, energy */
--secondary-orange-light: #FB923C;
--secondary-orange-dark: #EA580C;
```

### 2.2 Neutral Colors
```css
/* Neutral Palette */
--neutral-white: #FFFFFF;
--neutral-gray-50: #F9FAFB;
--neutral-gray-100: #F3F4F6;
--neutral-gray-200: #E5E7EB;
--neutral-gray-300: #D1D5DB;
--neutral-gray-400: #9CA3AF;
--neutral-gray-500: #6B7280;
--neutral-gray-600: #4B5563;
--neutral-gray-700: #374151;
--neutral-gray-800: #1F2937;
--neutral-gray-900: #111827;
```

### 2.3 Semantic Colors
```css
/* Status Colors */
--success-green: #10B981;
--success-green-light: #34D399;
--success-green-dark: #059669;

--warning-yellow: #F59E0B;
--warning-yellow-light: #FBBF24;
--warning-yellow-dark: #D97706;

--error-red: #EF4444;
--error-red-light: #F87171;
--error-red-dark: #DC2626;

--info-blue: #3B82F6;
--info-blue-light: #60A5FA;
--info-blue-dark: #2563EB;
```

### 2.4 3D Printing Specific Colors
```css
/* Material Colors for 3D Printing */
--material-pla: #4ADE80;         /* PLA - Green */
--material-abs: #F59E0B;         /* ABS - Orange */
--material-petg: #8B5CF6;        /* PETG - Purple */
--material-tpu: #EC4899;         /* TPU - Pink */
--material-wood: #92400E;        /* Wood Fill - Brown */
--material-metal: #6B7280;       /* Metal Fill - Gray */
```

## 3. Typography

### 3.1 Font Stack
```css
/* Primary Font - Inter (Modern, Technical) */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Secondary Font - JetBrains Mono (Code, Technical Details) */
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;

/* Display Font - Poppins (Headlines, Marketing) */
--font-display: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
```

### 3.2 Typography Scale
```css
/* Font Sizes */
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
--text-5xl: 3rem;        /* 48px */
--text-6xl: 3.75rem;     /* 60px */

/* Line Heights */
--leading-tight: 1.25;
--leading-snug: 1.375;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
--leading-loose: 2;

/* Font Weights */
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

### 3.3 Typography Usage
```css
/* Heading Styles */
.heading-1 {
  font-family: var(--font-display);
  font-size: var(--text-5xl);
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  color: var(--neutral-gray-900);
}

.heading-2 {
  font-family: var(--font-display);
  font-size: var(--text-4xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-tight);
  color: var(--neutral-gray-900);
}

.heading-3 {
  font-family: var(--font-primary);
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-snug);
  color: var(--neutral-gray-800);
}

/* Body Text */
.body-large {
  font-family: var(--font-primary);
  font-size: var(--text-lg);
  font-weight: var(--font-normal);
  line-height: var(--leading-relaxed);
  color: var(--neutral-gray-700);
}

.body-normal {
  font-family: var(--font-primary);
  font-size: var(--text-base);
  font-weight: var(--font-normal);
  line-height: var(--leading-normal);
  color: var(--neutral-gray-700);
}

.body-small {
  font-family: var(--font-primary);
  font-size: var(--text-sm);
  font-weight: var(--font-normal);
  line-height: var(--leading-normal);
  color: var(--neutral-gray-600);
}
```

## 4. Spacing System

### 4.1 Spacing Scale
```css
/* Spacing Scale (8px base unit) */
--space-0: 0;
--space-1: 0.25rem;    /* 4px */
--space-2: 0.5rem;     /* 8px */
--space-3: 0.75rem;    /* 12px */
--space-4: 1rem;       /* 16px */
--space-5: 1.25rem;    /* 20px */
--space-6: 1.5rem;     /* 24px */
--space-8: 2rem;       /* 32px */
--space-10: 2.5rem;    /* 40px */
--space-12: 3rem;      /* 48px */
--space-16: 4rem;      /* 64px */
--space-20: 5rem;      /* 80px */
--space-24: 6rem;      /* 96px */
--space-32: 8rem;      /* 128px */
```

### 4.2 Layout Spacing
```css
/* Component Spacing */
--component-padding-sm: var(--space-4);
--component-padding-md: var(--space-6);
--component-padding-lg: var(--space-8);

/* Section Spacing */
--section-spacing-sm: var(--space-12);
--section-spacing-md: var(--space-16);
--section-spacing-lg: var(--space-24);

/* Container Max Widths */
--container-sm: 640px;
--container-md: 768px;
--container-lg: 1024px;
--container-xl: 1280px;
--container-2xl: 1536px;
```

## 5. Component Library

### 5.1 Buttons

#### Primary Button
```css
.btn-primary {
  background-color: var(--primary-blue);
  color: var(--neutral-white);
  padding: var(--space-3) var(--space-6);
  border-radius: 0.5rem;
  font-weight: var(--font-medium);
  font-size: var(--text-base);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background-color: var(--primary-blue-light);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-primary:active {
  background-color: var(--primary-blue-dark);
  transform: translateY(0);
}
```

#### Secondary Button
```css
.btn-secondary {
  background-color: transparent;
  color: var(--primary-blue);
  padding: var(--space-3) var(--space-6);
  border: 2px solid var(--primary-blue);
  border-radius: 0.5rem;
  font-weight: var(--font-medium);
  font-size: var(--text-base);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background-color: var(--primary-blue);
  color: var(--neutral-white);
}
```

#### CTA Button (Call-to-Action)
```css
.btn-cta {
  background: linear-gradient(135deg, var(--secondary-orange), var(--secondary-orange-dark));
  color: var(--neutral-white);
  padding: var(--space-4) var(--space-8);
  border-radius: 0.75rem;
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(249, 115, 22, 0.3);
}

.btn-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.4);
}
```

### 5.2 Form Elements

#### Input Fields
```css
.input-field {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--neutral-gray-300);
  border-radius: 0.5rem;
  font-size: var(--text-base);
  font-family: var(--font-primary);
  transition: border-color 0.2s ease;
}

.input-field:focus {
  outline: none;
  border-color: var(--primary-blue);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.input-field:invalid {
  border-color: var(--error-red);
}
```

#### Select Dropdown
```css
.select-field {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--neutral-gray-300);
  border-radius: 0.5rem;
  font-size: var(--text-base);
  font-family: var(--font-primary);
  background-color: var(--neutral-white);
  cursor: pointer;
}
```

### 5.3 Cards

#### Product Card
```css
.product-card {
  background-color: var(--neutral-white);
  border-radius: 1rem;
  padding: var(--space-6);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid var(--neutral-gray-200);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}
```

#### Info Card
```css
.info-card {
  background-color: var(--neutral-gray-50);
  border: 1px solid var(--neutral-gray-200);
  border-radius: 0.75rem;
  padding: var(--space-5);
}
```

### 5.4 Navigation

#### Header Navigation
```css
.nav-header {
  background-color: var(--neutral-white);
  border-bottom: 1px solid var(--neutral-gray-200);
  padding: var(--space-4) 0;
  position: sticky;
  top: 0;
  z-index: 50;
}

.nav-link {
  color: var(--neutral-gray-700);
  font-weight: var(--font-medium);
  padding: var(--space-2) var(--space-4);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.nav-link:hover {
  color: var(--primary-blue);
  background-color: var(--neutral-gray-50);
}

.nav-link.active {
  color: var(--primary-blue);
  background-color: var(--primary-blue-light);
  background-opacity: 0.1;
}
```

## 6. Icons & Imagery

### 6.1 Icon System
- **Icon Library**: Heroicons (outline and solid variants)
- **Icon Sizes**: 16px, 20px, 24px, 32px, 48px
- **Icon Colors**: Match text colors for consistency
- **3D Printing Icons**: Custom icons for materials, processes, and tools

### 6.2 Image Guidelines
- **Product Images**: High-resolution, consistent lighting, white background
- **3D Models**: Optimized GLTF/GLB formats, progressive loading
- **Hero Images**: Modern, technology-focused, high-quality photography
- **Aspect Ratios**: 16:9 (hero), 1:1 (product thumbnails), 4:3 (product details)

## 7. Layout Grid

### 7.1 Grid System
```css
/* 12-Column Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-6);
}

/* Responsive Breakpoints */
@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
}

@media (min-width: 641px) and (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(6, 1fr);
    gap: var(--space-5);
  }
}
```

### 7.2 Container Widths
```css
.container {
  max-width: var(--container-xl);
  margin: 0 auto;
  padding: 0 var(--space-4);
}

@media (min-width: 640px) {
  .container {
    padding: 0 var(--space-6);
  }
}

@media (min-width: 1024px) {
  .container {
    padding: 0 var(--space-8);
  }
}
```

## 8. Animation & Transitions

### 8.1 Transition Timing
```css
/* Standard Transitions */
--transition-fast: 0.15s ease;
--transition-normal: 0.2s ease;
--transition-slow: 0.3s ease;

/* Easing Functions */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
```

### 8.2 Hover Effects
- **Subtle Elevation**: 2-4px translateY with shadow increase
- **Color Transitions**: Smooth color changes on interactive elements
- **Scale Effects**: Slight scale (1.02-1.05) for emphasis

### 8.3 Loading States
- **Skeleton Screens**: Gray placeholder blocks with shimmer effect
- **Spinners**: Rotating circle for quick actions
- **Progress Bars**: Linear progress for file uploads

## 9. Responsive Design

### 9.1 Breakpoints
```css
/* Mobile First Approach */
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;
--breakpoint-xl: 1280px;
--breakpoint-2xl: 1536px;
```

### 9.2 Mobile Optimizations
- **Touch Targets**: Minimum 44px for interactive elements
- **Thumb-Friendly**: Important actions within thumb reach
- **Simplified Navigation**: Collapsible menu, bottom navigation
- **Optimized Forms**: Large inputs, clear labels, minimal steps

## 10. Accessibility

### 10.1 Color Contrast
- **AA Compliance**: Minimum 4.5:1 contrast ratio for normal text
- **AAA Compliance**: 7:1 contrast ratio for important content
- **Color Independence**: Information not conveyed by color alone

### 10.2 Focus States
```css
.focus-visible {
  outline: 2px solid var(--primary-blue);
  outline-offset: 2px;
}
```

### 10.3 Screen Reader Support
- **Semantic HTML**: Proper heading hierarchy, landmarks
- **ARIA Labels**: Descriptive labels for complex interactions
- **Alt Text**: Meaningful descriptions for images
- **Skip Links**: Navigation shortcuts for keyboard users

## 11. Dark Mode Support

### 11.1 Dark Color Palette
```css
@media (prefers-color-scheme: dark) {
  :root {
    --neutral-white: #111827;
    --neutral-gray-50: #1F2937;
    --neutral-gray-100: #374151;
    --neutral-gray-900: #F9FAFB;
    /* Additional dark mode colors */
  }
}
```

## 12. Performance Considerations

### 12.1 CSS Optimization
- **Critical CSS**: Inline above-the-fold styles
- **CSS Modules**: Component-scoped styles
- **Purge Unused**: Remove unused CSS in production

### 12.2 Image Optimization
- **WebP Format**: Modern image format with better compression
- **Responsive Images**: Multiple sizes for different viewports
- **Lazy Loading**: Load images as they enter viewport

---

**Design System Version**: 1.0
**Last Updated**: [Current Date]
**Status**: Phase 2 - In Progress

**Next Steps**: 
1. Create detailed page mockups using this design system
2. Build interactive prototypes
3. Conduct usability testing
4. Refine based on feedback