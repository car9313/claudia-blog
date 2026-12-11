interface TitleHeaderProps{
    title:string;
    description:string;
}
export default function TitleHeader({title,description}:TitleHeaderProps) {
  return (
     <>
      {title && (
        <div className="mx-auto w-full max-w-5xl border-t border-border px-6 pt-8 pb-6">
          <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-[-0.015em] text-foreground text-balance">{title}</h2>
          {description && <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl text-pretty">{description}</p>}
        </div>
      )}
    </>
  )
}
