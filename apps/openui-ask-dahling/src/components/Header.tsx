import { Moon, RotateCcw, Settings2, Sun } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface HeaderProps {
  dark: boolean
  liveMode: boolean
  hasMessages: boolean
  onToggleDark: () => void
  onOpenSettings: () => void
  onReset: () => void
}

export function Header({ dark, liveMode, hasMessages, onToggleDark, onOpenSettings, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <a href="." className="flex items-center gap-2.5" aria-label="Ask Dahling home">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_18px_-2px_var(--primary)]">
            <span className="font-serif text-[15px] font-bold italic leading-none">D</span>
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight">
            Ask <em className="text-primary not-italic font-serif italic">Dahling</em>
          </span>
        </a>
        <Badge variant="outline" className="hidden border-primary/40 text-[10px] tracking-widest text-primary uppercase sm:inline-flex">
          OpenUI generative UI
        </Badge>
        <div className="ml-auto flex items-center gap-1">
          {liveMode ? (
            <Badge className="mr-1 gap-1.5 bg-primary/15 text-primary hover:bg-primary/15">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Live
            </Badge>
          ) : (
            <Badge variant="secondary" className="mr-1 text-[10px] tracking-wide uppercase">
              Demo mode
            </Badge>
          )}
          {hasMessages && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="icon-sm" onClick={onReset} aria-label="Start over">
                    <RotateCcw className="size-4" />
                  </Button>
                }
              />
              <TooltipContent>Start over</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="ghost" size="icon-sm" onClick={onToggleDark} aria-label="Toggle theme">
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </Button>
              }
            />
            <TooltipContent>{dark ? 'Light mode' : 'Dark mode'}</TooltipContent>
          </Tooltip>
          <Button variant="ghost" size="sm" onClick={onOpenSettings} className="gap-1.5">
            <Settings2 className="size-4" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
