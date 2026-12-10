type Props = {
  section?: string
  description?: string
}

export function ConversationSettingsHeader({ section, description }: Props) {
  return (
    <header className="flex shrink-0 flex-col justify-center border-b p-1.5 pl-6">
      <h1 className="text-base leading-tight font-semibold">{section}</h1>
      {description && (
        <p className="truncate text-sm text-muted-foreground">{description}</p>
      )}
    </header>
  )
}
