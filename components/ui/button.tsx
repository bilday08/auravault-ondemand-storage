import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Theo design system Aura Vault: nút chính = hổ phách (cta), phụ = viền teal 2px (outline),
// ghost = chữ teal, Zalo = xanh Zalo. Vùng bấm ≥ 48px (md) / 56px (lg), chữ 18px đậm.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border-2 bg-clip-padding font-bold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-primary-700 focus-visible:ring-offset-2 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary-700 text-white hover:bg-primary-800",
        cta: "border-transparent bg-accent-500 text-on-accent hover:bg-accent-600",
        outline:
          "border-primary-700 bg-white text-primary-700 hover:bg-primary-50 aria-expanded:bg-primary-50",
        secondary: "border-transparent bg-primary-100 text-primary-800 hover:bg-primary-200",
        ghost: "border-transparent text-primary-700 hover:bg-primary-50 aria-expanded:bg-primary-50",
        destructive: "border-transparent bg-danger-100 text-danger-800 hover:bg-[#fecaca]",
        link: "h-auto! border-0 px-0! text-primary-700 underline-offset-4 hover:underline",
        zalo: "border-transparent bg-zalo-500 text-white hover:bg-zalo-600",
      },
      size: {
        default:
          "h-12 gap-2 px-5 text-lg leading-6 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-8 gap-1 rounded-sm px-2.5 text-caption [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 gap-1.5 rounded-sm px-3.5 text-base [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 gap-2.5 px-6 text-lg leading-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-12",
        "icon-xs": "size-8 rounded-sm [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-10 rounded-sm",
        "icon-lg": "size-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
