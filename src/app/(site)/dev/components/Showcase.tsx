"use client";

import { processSteps } from "@/lib/content/home";
import type { ReactNode } from "react";
import { BlogCard } from "@/components/cards/BlogCard";
import { CollectionCard } from "@/components/cards/CollectionCard";
import { ProcessStack } from "@/components/cards/ProcessCard";
import { ProductCard, type ProductCardData } from "@/components/cards/ProductCard";
import { CookieBar, CookieCategories } from "@/components/consent/CookieConsent";
import { SavedEmpty } from "@/components/enquiry/SavedPanel";
import { Icon, WhatsAppIcon } from "@/components/icons/Icon";
import { RevealImage, RevealText } from "@/components/motion";
import { BottomSheet } from "@/components/overlay/BottomSheet";
import { Drawer } from "@/components/overlay/Drawer";
import { Modal } from "@/components/overlay/Modal";
import { TrustBand } from "@/components/sections/TrustBand";
import { AddButton } from "@/components/ui/AddButton";
import { ArrowLink, TextLink } from "@/components/ui/ArrowLink";
import { Badge, Eyebrow } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Chip, FilterChip } from "@/components/ui/Chip";
import { CloseButton } from "@/components/ui/CloseButton";
import { EnquiryBag } from "@/components/ui/EnquiryBag";
import { FaqItem } from "@/components/ui/FaqItem";
import { TextArea, TextField } from "@/components/ui/Field";
import { NavPill } from "@/components/ui/NavPill";
import { Photo } from "@/components/ui/Photo";
import { ToastPreview } from "@/components/ui/Toaster";
import { Toggle } from "@/components/ui/Toggle";
import { usePieceActions } from "@/hooks/usePieceActions";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Post } from "@/lib/content/types";
import { usePieces } from "@/lib/store/pieces";
import { toast } from "@/lib/store/toast";
import { useUi } from "@/lib/store/ui";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";
import { useState } from "react";

type DemoProduct = ProductCardData & {
  fabric?: { name: string; swatch: string };
  finish?: { name: string; swatch: string };
  size?: string;
};

type Props = {
  products: DemoProduct[];
  posts: Post[];
  categories: { slug: string; name: string; image: { src: string; alt: string } | null }[];
  trustBand: string[];
};

const sections = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["space", "Space, radius & motion"],
  ["buttons", "Buttons"],
  ["icon-buttons", "Icon buttons"],
  ["inputs", "Inputs & toggle"],
  ["nav", "Pills, chips & links"],
  ["cards", "Cards"],
  ["process", "Process stack"],
  ["faq", "FAQ"],
  ["toasts", "Toasts"],
  ["overlays", "Sheets, drawer & modal"],
  ["consent", "Cookie consent"],
  ["motion", "Motion"],
] as const;

const STATES = ["default", "hover", "active", "focus", "disabled"] as const;
const STATE_LABEL: Record<(typeof STATES)[number], string> = {
  default: "Default",
  hover: "Hover",
  active: "Pressed",
  focus: "Focus",
  disabled: "Disabled",
};

/** Render children with a forced :hover / :active / :focus-visible look (see globals.css). */
function Forced({ state, children }: { state: string; children: ReactNode }) {
  return (
    <span
      data-force={state === "default" || state === "disabled" ? undefined : state}
      className="contents"
    >
      {children}
    </span>
  );
}

export function Showcase({ products, posts, categories, trustBand }: Props) {
  const reduced = useReducedMotion();
  const pieces = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.image ?? undefined,
    size: p.size,
    fabric: p.fabric ? { name: p.fabric.name, colour: p.fabric.swatch } : undefined,
    finish: p.finish ? { name: p.finish.name, colour: p.finish.swatch } : undefined,
  }));
  const [arlo, oro, mira] = [pieces[0]!, pieces[1]!, pieces[2]!];

  return (
    <div className="pb-30">
      <header className="flex flex-col gap-4 px-5 pt-10 pb-8 md:px-8 lg:px-16 lg:pt-16">
        <Eyebrow>Design system · Phase 1</Eyebrow>
        <RevealText as="h1" priority className="type-h1 text-heading">
          Components
        </RevealText>
        <p className="max-w-[60ch] type-body text-body">
          Every component and state from the Zenwoods design system, built from the Figma boards.
          Hover, pressed and focus are forced here so they can be compared side by side; everything
          is also live. Reduced motion is{" "}
          <strong className="text-heading">{reduced ? "on" : "off"}</strong> on this device.
        </p>
        <nav aria-label="Sections">
          <ul className="flex flex-wrap gap-2">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex min-h-11 items-center rounded-pill px-4 type-nav text-heading inset-ring inset-ring-line-strong hover:bg-tint-wine"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Section id="colour" title="Colour">
        <ColourTokens />
      </Section>

      <Section id="type" title="Type">
        <TypeScale />
      </Section>

      <Section id="space" title="Space, radius & motion">
        <SpaceRadiusMotion />
      </Section>

      <Section id="buttons" title="Buttons">
        <p className="type-body-sm text-muted">
          Radius 0. Primary and Outline on ivory; Inverse on wine bands.
        </p>
        <StateTable
          rows={[
            ["Primary", (s) => <Button disabled={s === "disabled"}>Chat on WhatsApp</Button>],
            [
              "Outline",
              (s) => (
                <Button variant="outline" disabled={s === "disabled"}>
                  Continue browsing
                </Button>
              ),
            ],
          ]}
        />
        <div data-bg="dark" className="rounded-card bg-surface-inverse p-6">
          <StateTable
            dark
            rows={[
              [
                "Inverse",
                (s) => (
                  <Button variant="inverse" disabled={s === "disabled"}>
                    Chat on WhatsApp
                  </Button>
                ),
              ],
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button icon={<WhatsAppIcon size={18} />}>With icon</Button>
          <div className="w-full max-w-sm">
            <Button fullWidth variant="outline">
              Full width
            </Button>
          </div>
        </div>
      </Section>

      <Section id="icon-buttons" title="Icon buttons">
        <p className="type-body-sm text-muted">
          Circles when they float or stand alone; squares inside a component. Every one has a 44px
          hit area.
        </p>
        <Sub title="Close Button (square, 40)">
          <Row>
            {(["default", "hover", "active", "focus"] as const).map((s) => (
              <Labelled key={s} label={STATE_LABEL[s]}>
                <Forced state={s}>
                  <CloseButton />
                </Forced>
              </Labelled>
            ))}
            <div className="flex items-center gap-4 rounded-card-sm bg-surface-inverse p-4">
              <Labelled label="Inverse" dark>
                <CloseButton tone="inverse" />
              </Labelled>
            </div>
          </Row>
        </Sub>
        <Sub title="Add Button">
          <Row>
            <Labelled label="Circle 36">
              <AddButton piece={arlo} size={36} />
            </Labelled>
            <Labelled label="Hover">
              <Forced state="hover">
                <AddButton piece={arlo} size={36} />
              </Forced>
            </Labelled>
            <Labelled label="Focus">
              <Forced state="focus">
                <AddButton piece={arlo} size={36} />
              </Forced>
            </Labelled>
            <Labelled label="Saved">
              <AddButton piece={arlo} size={36} forceSaved />
            </Labelled>
            <Labelled label="Circle 32 (mobile)">
              <AddButton piece={arlo} size={32} />
            </Labelled>
            <Labelled label="Square 48 (sticky bar)">
              <AddButton piece={arlo} shape="square" size={48} />
            </Labelled>
            <Labelled label="Square saved">
              <AddButton piece={arlo} shape="square" size={48} forceSaved />
            </Labelled>
          </Row>
        </Sub>
        <Sub title="Enquiry Bag (circle): hidden at 0, 9+ above 9, bumps on add">
          <Row>
            {[0, 1, 3, 9, 12].map((n) => (
              <Labelled key={n} label={`${n} ${n === 1 ? "piece" : "pieces"}`}>
                <EnquiryBag count={n} onClick={() => {}} />
              </Labelled>
            ))}
            <Labelled label="Mobile 40">
              <EnquiryBag size={40} count={2} onClick={() => {}} />
            </Labelled>
            <Labelled label="Live">
              <EnquiryBag />
            </Labelled>
            <BumpDemo piece={mira} />
          </Row>
        </Sub>
        <Sub title="Header menu and WhatsApp FAB (circles)">
          <Row>
            <Labelled label="Menu 40">
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong text-heading">
                <Icon name="menu" size={18} strokeWidth={1.5} />
              </span>
            </Labelled>
            <Labelled label="FAB · light">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-action-primary text-inverse outline-2 outline-surface-page">
                <WhatsAppIcon size={26} />
              </span>
            </Labelled>
            <div className="rounded-card-sm bg-surface-inverse p-4">
              <Labelled label="FAB · over wine" dark>
                <span className="inline-flex size-14 items-center justify-center rounded-full bg-surface-page text-heading outline-2 outline-surface-page">
                  <WhatsAppIcon size={26} />
                </span>
              </Labelled>
            </div>
          </Row>
          <p className="type-caption text-muted">
            The live FAB shows below 768px, bottom-right, 16px from the edges. It turns ivory over
            sections marked data-bg=&quot;dark&quot; (scroll to the footer) and hides while a sheet
            or the menu is open.
          </p>
        </Sub>
      </Section>

      <Section id="inputs" title="Inputs & toggle">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <TextField
            label="Your email"
            placeholder="name@email.com"
            helper="We use it to send you a copy of your enquiry."
          />
          <Forced state="focus">
            <TextField
              label="Focus"
              placeholder="name@email.com"
              helper="2px border-focus, drawn inside"
            />
          </Forced>
          <TextField
            label="Filled"
            defaultValue="ananya@email.com"
            helper="Value in the heading colour"
          />
          <TextField
            label="Your email"
            defaultValue="ananya@email"
            error="Enter a valid email, like name@email.com"
          />
          <TextField
            label="Disabled"
            placeholder="name@email.com"
            disabled
            helper="Not available"
          />
          <TextArea
            label="Anything else?"
            hint="Optional"
            placeholder="e.g. my wall is about 210 cm wide"
          />
        </div>
        <Sub title="Toggle (role=switch)">
          <ToggleDemo />
        </Sub>
      </Section>

      <Section id="nav" title="Pills, chips & links">
        <Sub title="Nav Pill">
          <Row>
            {(["default", "hover", "focus"] as const).map((s) => (
              <Labelled key={s} label={STATE_LABEL[s]}>
                <Forced state={s}>
                  <NavPill href="#nav">Collections</NavPill>
                </Forced>
              </Labelled>
            ))}
            <Labelled label="Active">
              <NavPill href="#nav" active>
                Collections
              </NavPill>
            </Labelled>
          </Row>
        </Sub>
        <Sub title="Chips (fully rounded)">
          <Row>
            <Labelled label="Chip · default">
              <Chip tone="default">Made to order</Chip>
            </Labelled>
            <div className="rounded-card-sm bg-surface-inverse p-4">
              <Labelled label="Chip · inverse" dark>
                <Chip>Delivery in 6–8 weeks</Chip>
              </Labelled>
            </div>
            <FilterDemo />
          </Row>
        </Sub>
        <Sub title="Arrow link and text link">
          <Row>
            <Labelled label="Title">
              <ArrowLink href="#nav">View all collections</ArrowLink>
            </Labelled>
            <Labelled label="Title · hover">
              <Forced state="hover">
                <ArrowLink href="#nav">View all collections</ArrowLink>
              </Forced>
            </Labelled>
            <Labelled label="Body">
              <ArrowLink href="#nav" size="body">
                Read the guide
              </ArrowLink>
            </Labelled>
            <Labelled label="Text link">
              <TextLink href="#nav">Cookie Policy</TextLink>
            </Labelled>
          </Row>
        </Sub>
        <Sub title="Badges and eyebrows">
          <Row>
            <Badge>New</Badge>
            <Badge variant="walnut">Bestseller</Badge>
            <Badge variant="outline">Made to order</Badge>
            <Badge variant="inverse">Custom size</Badge>
            <Eyebrow>From the blog</Eyebrow>
            <Eyebrow variant="script">Made in Chennai</Eyebrow>
          </Row>
        </Sub>
      </Section>

      <Section id="cards" title="Cards">
        <Sub title="Product Card · desktop (radius 14) and hover">
          <div className="sm:grid-cols-2 grid gap-6 lg:grid-cols-4">
            <ProductCard product={products[0]!} size="desktop" sizes="320px" />
            <Forced state="hover">
              <ProductCard product={products[1]!} size="desktop" sizes="320px" />
            </Forced>
            <ProductCard product={products[2]!} size="desktop" sizes="320px" />
            <ProductCard product={products[3]!} size="desktop" sizes="320px" />
          </div>
        </Sub>
        <Sub title="Product Card · mobile (radius 12)">
          <div className="grid max-w-[390px] grid-cols-2 gap-4">
            {products.slice(4, 8).map((p) => (
              <ProductCard key={p.id} product={p} size="mobile" sizes="175px" />
            ))}
          </div>
        </Sub>
        <Sub title="Product Card · on a wine band">
          <div
            data-bg="dark"
            className="sm:grid-cols-2 grid gap-6 rounded-card bg-surface-inverse p-6 lg:grid-cols-4"
          >
            {products.slice(8, 12).map((p) => (
              <ProductCard key={p.id} product={p} tone="inverse" sizes="320px" />
            ))}
          </div>
        </Sub>
        <Sub title="Blog Card">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </Sub>
        <Sub title="Collection Card (arch)">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {categories.map((c) => (
              <CollectionCard key={c.slug} collection={c} />
            ))}
          </div>
        </Sub>
      </Section>

      <Section id="process" title="Process stack">
        <p className="type-body-sm text-muted">
          Scroll: each card pins below the last, leaving its 56px strip visible; the step index
          updates. With reduced motion the cards are a plain list.
        </p>
        <ProcessStack steps={processSteps} />
      </Section>

      <Section id="faq" title="FAQ">
        <div data-bg="dark" className="rounded-card bg-surface-inverse px-6 py-4 lg:px-10">
          <FaqItem question="What can I customise?" defaultOpen headingLevel={3}>
            Most pieces can be adapted in size, upholstery, colour and wood finish, along with
            selected design details. What is possible depends on the piece, and we confirm the
            options with you on WhatsApp.
          </FaqItem>
          <FaqItem question="Do you deliver across Chennai?" headingLevel={3}>
            Yes. We deliver and place every piece ourselves, anywhere in Chennai.
          </FaqItem>
        </div>
        <div className="max-w-3xl">
          <FaqItem
            tone="default"
            question="What if my wall is narrower than your standard sizes?"
            headingLevel={3}
          >
            Most of our sofas can be made shorter or longer. Share your measurement and we will
            suggest the right length.
          </FaqItem>
          <FaqItem tone="default" question="Do I need to measure the lift?" headingLevel={3}>
            If the sofa has to go up in a lift, measure the door width, the inside depth and the
            height.
          </FaqItem>
        </div>
      </Section>

      <Section id="toasts" title="Toasts">
        <p className="type-body-sm text-muted">
          One at a time, bottom-left (above the FAB on mobile). 5s, 6s with Undo, 3s for Link
          copied; errors stay. Pauses on hover, closes on swipe or Esc.
        </p>
        <div className="flex flex-col items-start gap-3">
          <ToastPreview
            toast={{
              thumb: arlo.image,
              message: `${arlo.name} saved`,
              actions: [
                { label: "View list", onClick: () => {} },
                { label: "Undo", onClick: () => {} },
              ],
            }}
          />
          <ToastPreview
            toast={{
              thumb: arlo.image,
              message: `Removed ${arlo.name}`,
              actions: [{ label: "Undo", onClick: () => {} }],
            }}
          />
          <ToastPreview
            toast={{
              icon: "check",
              message: "Added to your enquiry",
              actions: [{ label: "View enquiry", onClick: () => {} }],
            }}
          />
          <ToastPreview toast={{ icon: "check", message: "Link copied" }} />
          <ToastPreview
            toast={{ icon: "check", message: "Message copied. Paste it in WhatsApp." }}
          />
          <ToastPreview
            toast={{
              tone: "error",
              message: "Couldn’t open WhatsApp. Try again.",
              actions: [{ label: "Retry", onClick: () => {} }],
            }}
          />
        </div>
        <ToastTriggers piece={oro} />
      </Section>

      <Section id="overlays" title="Sheets, drawer & modal">
        <p className="type-body-sm text-muted">
          240ms slide or fade, scrim fades in, focus is trapped, Esc and the scrim close, focus
          returns to the button. Panels are a drawer from 1024px and a bottom sheet below.
        </p>
        <OverlayDemos pieces={[arlo, mira, oro]} />
        <Sub title="Saved panel · empty state (inline)">
          <div className="max-w-[560px] rounded-card border border-line bg-surface-raised">
            <SavedEmpty />
          </div>
        </Sub>
      </Section>

      <Section id="consent" title="Cookie consent">
        <p className="type-body-sm text-muted">
          The live bar appears on a first visit (clear the zw_consent cookie to see it again).
          Accept and Decline have equal weight; GA4 loads only after Accept. Footer “Cookie
          settings” reopens the preferences.
        </p>
        <div className="overflow-hidden rounded-card border border-line bg-surface-raised">
          <CookieBar
            onAccept={() => {}}
            onDecline={() => {}}
            onManage={() => useUi.getState().openOverlay("cookie-preferences")}
          />
        </div>
        <div className="max-w-[560px] rounded-card border border-line bg-surface-raised p-8">
          <CookiePreview />
        </div>
      </Section>

      <Section id="motion" title="Motion">
        <Sub title="Headline reveal: lines rise 100% from a mask, 60ms apart, once in view">
          <RevealText as="p" className="max-w-[18ch] type-h2 text-heading">
            Furniture made to fit the way you live, in your size, fabric and finish
          </RevealText>
        </Sub>
        <Sub title="Image reveal: fade up 24px, or clip unmask from the bottom">
          <div className="grid gap-6 md:grid-cols-2">
            <RevealImage>
              <Photo
                src={products[5]?.image?.src}
                alt={products[5]?.image?.alt ?? ""}
                sizes="(min-width: 768px) 50vw, 100vw"
                frameClassName="aspect-[4/3] rounded-card"
                className="object-cover"
              />
            </RevealImage>
            <RevealImage variant="clip">
              <Photo
                src={products[6]?.image?.src}
                alt={products[6]?.image?.alt ?? ""}
                sizes="(min-width: 768px) 50vw, 100vw"
                frameClassName="aspect-[4/3] rounded-card"
                className="object-cover"
              />
            </RevealImage>
          </div>
        </Sub>
        <Sub title="Trust band: infinite marquee, pauses on hover">
          <div className="-mx-5 md:-mx-8 lg:-mx-16">
            <TrustBand phrases={trustBand} />
          </div>
        </Sub>
        <Sub title="Tokens">
          <ul className="grid gap-2 type-body-sm text-body md:grid-cols-2">
            <li>
              Durations: fast {motion.durationMs.fast}, base {motion.durationMs.base}, slow{" "}
              {motion.durationMs.slow}, reveal {motion.durationMs.reveal} ms
            </li>
            <li>
              Ease out: cubic-bezier(0.22, 1, 0.36, 1) · in-out: cubic-bezier(0.65, 0, 0.35, 1)
            </li>
            <li>
              Header: hides after 80px down, returns on scroll up (240ms) with ivory and a hairline
            </li>
            <li>
              Footer wordmark: hover swaps letters to photos; on touch it plays once in view (600ms,
              80ms apart)
            </li>
          </ul>
        </Sub>
      </Section>
    </div>
  );
}

/* ── Layout helpers ─────────────────────────────────────── */

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="scroll-mt-24 border-t border-line px-5 py-14 md:px-8 lg:px-16 lg:py-20"
    >
      <div className="flex flex-col gap-8">
        <RevealText as="h2" id={`${id}-h`} className="type-h2 text-heading">
          {title}
        </RevealText>
        {children}
      </div>
    </section>
  );
}

function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="type-label text-accent">{title}</h3>
      {children}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-end gap-6">{children}</div>;
}

function Labelled({
  label,
  dark,
  children,
}: {
  label: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className={cn("type-caption", dark ? "text-inverse" : "text-muted")}>{label}</span>
    </div>
  );
}

function StateTable({
  rows,
  dark,
}: {
  rows: [string, (s: (typeof STATES)[number]) => ReactNode][];
  dark?: boolean;
}) {
  return (
    <div className="overflow-x-auto" data-lenis-prevent>
      <table className="border-separate border-spacing-x-4 border-spacing-y-3">
        <thead>
          <tr>
            <th className="sr-only">Variant</th>
            {STATES.map((s) => (
              <th
                key={s}
                className={cn(
                  "text-left type-caption font-normal",
                  dark ? "text-inverse" : "text-muted",
                )}
              >
                {STATE_LABEL[s]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, render]) => (
            <tr key={name}>
              <th
                scope="row"
                className={cn(
                  "pr-2 text-left type-label font-normal",
                  dark ? "text-inverse" : "text-heading",
                )}
              >
                {name}
              </th>
              {STATES.map((s) => (
                <td key={s}>
                  <Forced state={s}>{render(s)}</Forced>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Token boards ───────────────────────────────────────── */

const colourGroups: [string, string[]][] = [
  [
    "Surface",
    [
      "--surface-page",
      "--surface-raised",
      "--surface-alt",
      "--surface-media",
      "--surface-inverse",
      "--surface-accent",
      "--surface-warm",
    ],
  ],
  [
    "Text",
    [
      "--text-heading",
      "--text-body",
      "--text-muted",
      "--text-accent",
      "--text-secondary",
      "--text-inverse",
      "--text-disabled",
    ],
  ],
  [
    "Action",
    [
      "--action-primary",
      "--action-primary-hover",
      "--action-secondary",
      "--action-secondary-hover",
      "--action-disabled",
    ],
  ],
  [
    "Border & feedback",
    [
      "--border-default",
      "--border-strong",
      "--border-focus",
      "--border-inverse",
      "--feedback-error",
      "--feedback-success",
    ],
  ],
  ["Tints", ["--tint-wine", "--tint-terracotta", "--tint-olive"]],
];

function ColourTokens() {
  return (
    <div className="flex flex-col gap-8">
      {colourGroups.map(([group, vars]) => (
        <div key={group} className="flex flex-col gap-3">
          <h3 className="type-label text-accent">{group}</h3>
          <ul className="sm:grid-cols-4 grid grid-cols-2 gap-3 lg:grid-cols-7">
            {vars.map((v) => (
              <li key={v} className="flex flex-col gap-2">
                <span
                  className="h-16 rounded-card-sm border border-line"
                  style={{ background: `var(${v})` }}
                />
                <code className="type-caption text-body">{v}</code>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const typeStyles: [string, string, string][] = [
  ["type-wordmark", "Wordmark · 76 → 212", "ZEN"],
  ["type-display", "Display · 40 → 96", "Made for your home"],
  ["type-h1", "H1 · 40 → 64", "Custom furniture in Chennai"],
  ["type-h2", "H2 · 32 → 56", "Shape the details"],
  ["type-h3", "H3 · 24 → 30", "Nothing saved yet"],
  ["type-title", "Title · 18 → 24", "Customisable furniture, made to order in Chennai."],
  ["type-quote", "Quote · 20 → 28", "“It now looks like it was built with the house.”"],
  ["type-script", "Script · 26 (Pinyon Script, accents only)", "Made in Chennai"],
  [
    "type-body",
    "Body · 16/1.6",
    "Choose the size, fabric and finish, then enquire on WhatsApp. No payment now.",
  ],
  [
    "type-body-sm",
    "Body Small · 14/1.5",
    "Essential cookies keep the site working and remember your saved pieces.",
  ],
  ["type-caption", "Caption · 13/1.4", "Free to enquire. No payment or commitment."],
  ["type-label", "Label · 12 caps", "From the blog"],
  ["type-button", "Button · 12 caps", "Chat on WhatsApp"],
  ["type-nav", "Nav · 14", "Collections"],
];

function TypeScale() {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {typeStyles.map(([cls, label, sample]) => (
        <li
          key={cls}
          className="grid gap-2 py-4 lg:grid-cols-[260px_1fr] lg:items-baseline lg:gap-8"
        >
          <span className="type-caption text-muted">
            <code>{cls}</code> · {label}
          </span>
          <span className={cn("overflow-hidden text-heading", cls)}>{sample}</span>
        </li>
      ))}
    </ul>
  );
}

function SpaceRadiusMotion() {
  const space = [4, 8, 12, 16, 24, 32, 48, 64, 96];
  const radii: [string, string][] = [
    ["rounded-none", "0 · buttons, inputs"],
    ["rounded-sm", "2 · handle"],
    ["rounded-card-sm", "12 · cards (mobile)"],
    ["rounded-card", "16 · cards, modal"],
    ["rounded-pill", "999 · chips, pills"],
  ];
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <h3 className="type-label text-accent">Spacing</h3>
        <ul className="flex flex-col gap-2">
          {space.map((s) => (
            <li key={s} className="flex items-center gap-4">
              <code className="w-24 type-caption text-muted">--space-{s}</code>
              <span className="h-3 bg-surface-warm" style={{ width: `var(--space-${s})` }} />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="type-label text-accent">Radius</h3>
        <ul className="flex flex-wrap gap-4">
          {radii.map(([cls, label]) => (
            <li key={cls} className="flex flex-col gap-2">
              <span className={cn("size-20 border border-line-strong bg-surface-alt", cls)} />
              <span className="max-w-24 type-caption text-muted">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Interactive demos ──────────────────────────────────── */

function ToggleDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <Row>
      <Labelled label={`On (${a ? "on" : "off"})`}>
        <Toggle checked={a} onChange={setA} label="Preferences cookies" />
      </Labelled>
      <Labelled label={`Off (${b ? "on" : "off"})`}>
        <Toggle checked={b} onChange={setB} label="Analytics cookies" />
      </Labelled>
      <Labelled label="Locked">
        <Toggle checked locked label="Essential cookies" />
      </Labelled>
      <Labelled label="Focus">
        <Forced state="focus">
          <Toggle checked={false} label="Focus example" />
        </Forced>
      </Labelled>
    </Row>
  );
}

function FilterDemo() {
  const options = ["All", "Sofas & Seating", "Tables & Dining", "Bedroom"];
  const [on, setOn] = useState("All");
  return (
    <Labelled label="Filter chips (aria-pressed)">
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <FilterChip key={o} selected={on === o} onClick={() => setOn(o)}>
            {o}
          </FilterChip>
        ))}
      </div>
    </Labelled>
  );
}

type DemoPiece = Parameters<ReturnType<typeof usePieceActions>["addToEnquiry"]>[0];

function BumpDemo({ piece }: { piece: DemoPiece }) {
  const { addToEnquiry } = usePieceActions();
  return (
    <Labelled label="Adds a piece to the live list">
      <Button variant="outline" onClick={() => addToEnquiry(piece)}>
        Add to enquiry list
      </Button>
    </Labelled>
  );
}

function ToastTriggers({ piece }: { piece: DemoPiece }) {
  const { toggleSave } = usePieceActions();
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => toggleSave(piece)}>
        Save / remove {piece.name}
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ icon: "check", message: "Link copied", duration: 3000 })}
      >
        Link copied
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            tone: "error",
            message: "Couldn’t open WhatsApp. Try again.",
            actions: [{ label: "Retry", onClick: () => {} }],
          })
        }
      >
        Error toast
      </Button>
    </div>
  );
}

function OverlayDemos({ pieces }: { pieces: DemoPiece[] }) {
  const [open, setOpen] = useState<"drawer" | "sheet" | "modal" | null>(null);
  const openOverlay = useUi((s) => s.openOverlay);
  const close = () => setOpen(null);
  const fillList = () => pieces.forEach((p) => usePieces.getState().add(p));
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            fillList();
            openOverlay("enquiry");
          }}
        >
          Enquiry panel
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            fillList();
            openOverlay("saved");
          }}
        >
          Saved panel
        </Button>
        <Button variant="outline" onClick={() => usePieces.getState().clear()}>
          Empty the list
        </Button>
        <Button variant="outline" onClick={() => openOverlay("menu")} className="lg:hidden">
          Menu drawer
        </Button>
        <Button variant="outline" onClick={() => setOpen("drawer")}>
          Drawer
        </Button>
        <Button variant="outline" onClick={() => setOpen("sheet")}>
          Bottom sheet
        </Button>
        <Button variant="outline" onClick={() => setOpen("modal")}>
          Modal
        </Button>
      </div>
      <Drawer
        open={open === "drawer"}
        onClose={close}
        title="Drawer"
        footer={
          <Button fullWidth onClick={close}>
            Done
          </Button>
        }
      >
        <p className="p-6 type-body text-body">
          Right drawer, 560 wide, surface-raised, no shadow. Header with the square Close Button, a
          scrolling body and a sticky footer.
        </p>
      </Drawer>
      <BottomSheet open={open === "sheet"} onClose={close} title="Filters">
        <div className="flex flex-col gap-4 px-5 pt-2 pb-8">
          <p className="type-body-sm text-body">Drag the handle down or swipe fast to close.</p>
          <div className="flex flex-wrap gap-2">
            {["Sofas & Seating", "Tables & Dining", "Bedroom", "Storage"].map((o) => (
              <FilterChip key={o}>{o}</FilterChip>
            ))}
          </div>
        </div>
      </BottomSheet>
      <Modal open={open === "modal"} onClose={close} title="Modal">
        <p className="type-body-sm text-body">Centred, 560 wide, radius 16, fades and rises 8px.</p>
      </Modal>
    </>
  );
}

function CookiePreview() {
  const [v, setV] = useState({ preferences: true, analytics: false });
  return (
    <div className="flex flex-col gap-2">
      <p className="type-d-h3 text-heading">Cookie preferences</p>
      <CookieCategories
        intro="Choose which cookies we can use. You can change this any time from “Cookie settings” in the footer."
        value={v}
        onChange={setV}
      />
      <div className="flex gap-3 pt-4">
        <Button variant="outline" className="flex-1">
          Decline all
        </Button>
        <Button className="flex-1">Save choices</Button>
      </div>
    </div>
  );
}
