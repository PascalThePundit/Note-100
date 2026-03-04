import * as React from "react"

interface LogoProps {
  className?: string
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <svg
      className={`w-16 h-8 ${className}`}
      viewBox="0 0 64 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="32"
        y="20"
        textAnchor="middle"
        className="fill-current text-primary font-bold text-lg"
      >
        N100
      </text>
    </svg>
  )
}

export { Logo }