"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { STAT_META } from "./data";
import { summarizeDelta } from "./engine";
import { getRegionLabel, getStatLabel, type AppLanguage } from "./i18n";
import type { CausalityEntry } from "./types";

function FeedGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6h16" />
      <path d="M4 12h12" />
      <path d="M4 18h8" />
      <circle cx="18" cy="12" r="2" />
      <circle cx="14" cy="18" r="2" />
    </svg>
  );
}

function CollapseGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 9l5 5 5-5" />
      <path d="M5 18h14" />
    </svg>
  );
}

interface SimulationLogCardProps {
  entries: CausalityEntry[];
  selectedEntryId: string | null;
  language: AppLanguage;
  onSelectEntry: (entry: CausalityEntry) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function SimulationLogCard({
  entries,
  selectedEntryId,
  language,
  onSelectEntry,
  collapsed,
  onToggleCollapsed,
}: SimulationLogCardProps) {
  const localizedStatMeta = STAT_META.map((entry) => ({
    ...entry,
    label: getStatLabel(entry.key, language),
  }));

  const isBg = language === "bg";
  const toggleLabel = collapsed
    ? isBg
      ? "Razgurni potoka na prichinnost"
      : "Expand causality feed"
    : isBg
      ? "Svii potoka na prichinnost"
      : "Collapse causality feed";

  if (collapsed) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center p-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full"
            aria-label={toggleLabel}
            onClick={onToggleCollapsed}
            data-testid="causality-feed-toggle"
          >
            <FeedGlyph className="h-5 w-5" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{isBg ? "Potok na prichinnost" : "Causality Feed"}</CardTitle>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0 rounded-full"
            aria-label={toggleLabel}
            onClick={onToggleCollapsed}
            data-testid="causality-feed-toggle"
          >
            <CollapseGlyph className="h-4 w-4" />
          </Button>
        </div>
        <CardDescription>
          {isBg
            ? "Deystvie -> nezabavni promeni -> planirani posledstviya -> pragove -> regionalen efekt."
            : "Action to immediate deltas to queued fallout to thresholds to region impact."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {isBg
              ? "Oshte nyama sabitiya. Izberi doktrina, izrazhodvay AP i reshi parvata kriza."
              : "No events yet. Choose doctrine, spend AP, and resolve the first crisis."}
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {entries.map((entry) => (
              <li
                key={entry.id}
                data-testid="causality-entry"
                className={`rounded border p-2 transition-colors ${
                  selectedEntryId === entry.id ? "border-primary bg-primary/5" : ""
                }`}
              >
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto w-full justify-start px-0 py-0 text-left"
                  onClick={() => onSelectEntry(entry)}
                >
                  <div className="w-full">
                    <p className="hidden font-medium sm:block">{isBg ? "Hod" : "Turn"} {entry.turn}</p>
                    <p className="text-xs text-muted-foreground">
                      {isBg ? "Deystvie" : "Action"}: {entry.actionLabel}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isBg ? "Nezabavno" : "Immediate"}:{" "}
                      {summarizeDelta(entry.immediateDeltas, localizedStatMeta) ||
                        (isBg ? "nyama" : "none")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isBg ? "Otlozheno" : "Delayed"}:{" "}
                      {entry.delayedEnqueued.join(", ") || (isBg ? "nyama" : "none")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isBg ? "Zadeystvano" : "Triggered"}:{" "}
                      {entry.thresholdsTriggered.join(" | ") || (isBg ? "nyama" : "none")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isBg ? "Zasegnati regioni" : "Affected regions"}:{" "}
                      {entry.regionImpacts.length > 0
                        ? entry.regionImpacts
                            .map((region) => getRegionLabel(region, language))
                            .join(", ")
                        : isBg
                          ? "nyama"
                          : "none"}
                    </p>
                  </div>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}