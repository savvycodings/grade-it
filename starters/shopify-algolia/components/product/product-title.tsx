type ProductTitleProps = {
  title: string
  className?: string
  currency?: string
  price: string | null
}

export const ProductTitle = ({ title, currency, price, className }: ProductTitleProps) => {
  return (
    <div className={className}>
      <h1 className="text-3xl font-black uppercase tracking-tight text-[#3b4cca] lg:text-4xl">{title}</h1>
      {!!price && (
        <p className="mt-3 text-2xl font-black text-[#b71c1c]">
          {currency}
          {price}
        </p>
      )}
    </div>
  )
}
