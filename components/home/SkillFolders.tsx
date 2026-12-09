"use client";

import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { Monitor, Plus, Server, Wrench } from "lucide-react";
import { pad2 } from "@/lib/i18n";
import type { Skill } from "@/content/skills";

const ICONS = { monitor: Monitor, server: Server, wrench: Wrench };

export type FolderView = {
  id: string;
  title: string;
  description: string;
  accent: string;
  icon: keyof typeof ICONS;
  items: Skill[];
};

/* Fixed positions of the six logo tiles peeking out of a closed folder (from the original design). */
const PEEK = [
  { start: "15%", bottom: "80%", rot: "-15deg", scale: 0.92, z: 1 },
  { start: "28%", bottom: "85%", rot: "-9deg", scale: 0.97, z: 2 },
  { start: "41%", bottom: "87%", rot: "-3deg", scale: 1.02, z: 3 },
  { start: "54%", bottom: "84%", rot: "4deg", scale: 1.04, z: 4 },
  { start: "69%", bottom: "71%", rot: "10deg", scale: 0.98, z: 3 },
  { start: "83%", bottom: "58%", rot: "16deg", scale: 0.93, z: 2 },
];
/* Base tilt of each row of pills (row 0 = first three items). */
const ROW_BASE = [0, -1.4, 1.5, -0.8];

function round(n: number, d = 1) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

/** Split items into rows of three; the cloud shows the last row on top. */
function rows(items: Skill[]) {
  const out: { skill: Skill; idx: number; rot: number; arch: number }[][] = [];
  for (let r = 0; r * 3 < items.length; r++) {
    const row = items.slice(r * 3, r * 3 + 3);
    const mid = (row.length - 1) / 2;
    out.push(
      row.map((skill, i) => ({
        skill,
        idx: r * 3 + i,
        rot: round((ROW_BASE[r] ?? 0) + (i - mid) * 4.2),
        arch: round(Math.abs(i - mid) * 4.5),
      })),
    );
  }
  return out.reverse();
}

function Logo({ skill, className, size }: { skill: Skill; className: string; size: number }) {
  return (
    <Image
      src={skill.logo}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      unoptimized
      className={`stack-item-logo ${className}${skill.invert ? " stack-item-logo--dark-invert" : ""}`}
    />
  );
}

export function SkillFolders({
  folders,
  t,
}: {
  folders: FolderView[];
  t: { itemsLabel: string; openLabel: string; closeLabel: string };
}) {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <div className="sfolder-stage">
      {folders.map((folder, fi) => {
        const isOpen = open === fi;
        const raised = fi === 1 && !isOpen;
        const Icon = ICONS[folder.icon];
        const cloudId = `${uid}-${folder.id}`;
        return (
          <div
            key={folder.id}
            className={`sfolder-slot${isOpen ? " is-open" : ""}${raised ? " is-raised" : ""}`}
            style={{ "--folder-accent": folder.accent } as CSSProperties}
          >
            <div className="sfolder-unit">
              <div className="sfolder-box">
                <div className="sfolder-aura" aria-hidden="true" />
                <div className="sfolder-peek" aria-hidden="true">
                  {folder.items.slice(0, 6).map((skill, i) => {
                    const p = PEEK[i];
                    return (
                      <span
                        key={`${skill.name}-${i}`}
                        className="sfolder-peek-tile"
                        style={
                          {
                            "--peek-start": p.start,
                            "--peek-bottom": p.bottom,
                            "--peek-rot": p.rot,
                            "--peek-scale": p.scale,
                            "--peek-idx": i,
                            zIndex: p.z,
                          } as CSSProperties
                        }
                      >
                        <Logo skill={skill} size={26} className="sfolder-peek-logo" />
                      </span>
                    );
                  })}
                </div>
                <div id={cloudId} className="sfolder-cloud" aria-hidden={!isOpen} role="region" aria-label={folder.title}>
                  {rows(folder.items).map((row, ri) => (
                    <div key={ri} className="sfolder-cloud-row">
                      {row.map(({ skill, idx, rot, arch }) => (
                        <span
                          key={`${skill.name}-${idx}`}
                          className="sfolder-pill"
                          title={skill.name}
                          style={{ "--pill-rot": `${rot}deg`, "--pill-arch": `${arch}px`, "--pill-idx": idx } as CSSProperties}
                        >
                          <Logo skill={skill} size={18} className="sfolder-pill-logo" />
                          <span className="sfolder-pill-name">{skill.name}</span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="sfolder-pocket"
                  aria-expanded={isOpen}
                  aria-controls={cloudId}
                  onClick={() => setOpen(isOpen ? -1 : fi)}
                >
                  <svg className="sfolder-svg" viewBox="0 0 340 184" fill="none" aria-hidden="true">
                    <path
                      className="sfolder-svg-shape"
                      d="M 1 22 A 21 21 0 0 1 22 1 L 176 1 C 226 1 226 57 276 57 L 318 57 A 21 21 0 0 1 339 78 L 339 162 A 21 21 0 0 1 318 183 L 22 183 A 21 21 0 0 1 1 162 Z"
                    />
                  </svg>
                  <span className="sfolder-content">
                    <span className="sfolder-tab">
                      <span className="sfolder-tab-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <span className="sfolder-tab-title">{folder.title}</span>
                    </span>
                    <span className="sfolder-body">
                      <span className="sfolder-desc">{folder.description}</span>
                      <span className="sfolder-meta">
                        <span className="sfolder-count">
                          {pad2(fi + 1)} · {pad2(folder.items.length)} {t.itemsLabel}
                        </span>
                        <span className="sfolder-action">
                          <span>{isOpen ? t.closeLabel : t.openLabel}</span>
                          <Plus size={14} className="sfolder-action-icon" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
