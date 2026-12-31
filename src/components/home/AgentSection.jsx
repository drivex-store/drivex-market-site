'use client';

// Variable Mapping: h -> FEATURED_TESTIMONIAL, p -> CLIENT_ICONS, g -> clientCount, v -> activeIndex, x -> setActiveIndex, y -> sectionRef, w -> orbitRef, b -> orbitItemRefs, C -> panelRefs, j -> stateRef, M -> progressRectRef, E -> nextButtonRef, R -> handleCopyClaude

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { toast } from 'sonner';
import { ArrowRightIcon } from '@/shared/icons/libraryIcons'; // NOTE: module id: 268817
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { Tabs } from '@/components/ui/Tabs'; // NOTE: module id: 512922
import { PaintOrb } from '@/components/animations/PaintOrb'; // NOTE: module id: 719070
import {
  CLAUDE_CODE_CMD,
  CURSOR_DEEPLINK,
  trackMcpInstall,
  VSCODE_LINK,
} from '@/components/mcp/McpInstall'; // NOTE: module id: 782549
import RevealText from '@/components/RevealText'; // NOTE: module id: 460391
import { getTestimonial } from '@/lib/testimonials'; // NOTE: module id: 967791

const FEATURED_TESTIMONIAL = getTestimonial('Bojan Stefanović');

function ClaudeIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
    </svg>
  );
}

function CursorIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23" />
    </svg>
  );
}

function VsCodeIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z" />
    </svg>
  );
}

const CLIENT_ICONS = [ClaudeIcon, CursorIcon, VsCodeIcon];

// NOTE: module id: 786628
export default function AgentSection() {
  const clients = t('home-v3.agent.clients');
  const clientCount = clients.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);
  const orbitRef = useRef(null);
  const orbitItemRefs = useRef([]);
  const panelRefs = useRef([]);
  const stateRef = useRef(null);
  const progressRectRef = useRef(null);
  const nextButtonRef = useRef(null);

  useGSAP(
    () => {
      const orbitEl = orbitRef.current;
      const items = orbitItemRefs.current.filter(Boolean);
      const state = {
        pos: 0,
        radius: 0,
        shown: 0,
        reduced: false,
        visible: false,
        timer: null,
      };

      function placeItems() {
        items.forEach((item, index) => {
          const angle =
            ((index - state.pos) * 2 * Math.PI) / clientCount - Math.PI / 2;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);

          item.style.transform = `translate(${cos * state.radius}px, ${sin * state.radius}px) translate(${-50 + 50 * cos}%, ${-50 + 50 * sin}%)`;
        });
      }

      stateRef.current = state;
      state.place = placeItems;

      const orbitObserver = new ResizeObserver(() => {
        state.radius = orbitEl.offsetWidth / 2 + 16;
        placeItems();
      });

      orbitObserver.observe(orbitEl);

      const nextButton = nextButtonRef.current;
      const buttonObserver = new ResizeObserver(() => {
        nextButton.style.width = `${nextButton.offsetHeight}px`;
      });

      buttonObserver.observe(nextButton);

      const matchMedia = gsap.matchMedia();

      matchMedia.add(
        {
          isReduced: '(prefers-reduced-motion: reduce)',
          isFull: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          state.reduced = !!context.conditions.isReduced;
        },
      );

      const intersectionObserver = new IntersectionObserver(([entry]) => {
        state.visible = entry.isIntersecting;
        state.timer?.paused(!state.visible);
      });

      intersectionObserver.observe(sectionRef.current);

      gsap.set(items, { opacity: (index) => (index === 0 ? 1 : 0.55) });
      gsap.set(panelRefs.current, { autoAlpha: (index) => +(index === 0) });

      return () => {
        orbitObserver.disconnect();
        buttonObserver.disconnect();
        intersectionObserver.disconnect();
        matchMedia.revert();
        stateRef.current = null;
      };
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const state = stateRef.current;

      if (!state || state.shown === activeIndex) {
        return;
      }

      const prevIndex = state.shown;

      state.shown = activeIndex;

      const delta =
        (((activeIndex - state.pos) % clientCount) +
          clientCount +
          clientCount / 2) %
          clientCount -
        clientCount / 2;
      const motionScale = +!state.reduced;

      gsap.to(state, {
        pos: state.pos + delta,
        duration: 0.9 * motionScale,
        ease: 'expo.inOut',
        overwrite: true,
        onUpdate: state.place,
      });
      gsap.to(orbitItemRefs.current, {
        opacity: (index) => (index === activeIndex ? 1 : 0.55),
        duration: 0.5 * motionScale,
        ease: 'expo.out',
        overwrite: true,
      });
      gsap.to(panelRefs.current[prevIndex], {
        autoAlpha: 0,
        y: -8,
        duration: 0.25 * motionScale,
        ease: 'expo.out',
        overwrite: true,
        force3D: true,
      });
      gsap.fromTo(
        panelRefs.current[activeIndex],
        { autoAlpha: 0, y: 8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5 * motionScale,
          delay: 0.125 * motionScale,
          ease: 'expo.out',
          overwrite: true,
          force3D: true,
        },
      );
    },
    { dependencies: [activeIndex] },
  );

  useGSAP(
    () => {
      const state = stateRef.current;
      const rect = progressRectRef.current;

      if (state && rect) {
        gsap.set(rect, { strokeDashoffset: 400 });

        if (!state.reduced) {
          state.timer = gsap.to(rect, {
            strokeDashoffset: 0,
            duration: 6,
            ease: 'none',
            autoRound: false,
            paused: !state.visible,
            onComplete: () => setActiveIndex((prev) => (prev + 1) % clientCount),
          });

          return () => {
            state.timer = null;
          };
        }
      }
    },
    { dependencies: [activeIndex], revertOnUpdate: true },
  );

  const handleCopyClaude = () => {
    trackMcpInstall('claude-code');
    navigator.clipboard
      .writeText(CLAUDE_CODE_CMD)
      .then(
        () => toast.success(t('home-v3.agent.copied')),
        () => {},
      );
  };

  return (
    <section
      ref={sectionRef}
      data-theme="dark"
      className="overflow-hidden bg-background py-64 text-foreground lg:py-160"
    >
      <div className="v2-container grid grid-cols-12 items-center gap-x-24 gap-y-48">
        <div className="contents lg:col-span-5 lg:col-start-2 lg:flex lg:flex-col">
          <AnimatedHeading
            as="h2"
            sizeClass="text-h2"
            className="col-span-12 max-w-[16ch] font-medium text-balance"
            trigger="scroll"
          >
            {t('home-v3.agent.headline')}
          </AnimatedHeading>
          <div className="order-3 col-span-12 flex flex-col items-start lg:order-none lg:mt-48">
            <div className="flex max-w-full items-stretch gap-8">
              <Tabs
                tabs={clients.map((client, index) => ({
                  id: String(index),
                  label: client.name,
                  Icon: CLIENT_ICONS[index],
                }))}
                activeId={String(activeIndex)}
                onChange={(id) => setActiveIndex(Number(id))}
                ariaLabel={t('home-v3.agent.tabsLabel')}
                selector
                iconSize="size-14"
                className="min-w-0"
              />
              <button
                ref={nextButtonRef}
                type="button"
                aria-label={t('home-v3.agent.next')}
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % clientCount)
                }
                className="relative inline-flex shrink-0 cursor-pointer items-center justify-center bg-surface text-foreground transition-[background-color,scale] duration-200 ease-(--ease-expo-out) hover:bg-surface/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/60 active:scale-90"
              >
                <ArrowRightIcon className="size-16" />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 size-full overflow-visible"
                >
                  <rect
                    ref={progressRectRef}
                    x="0"
                    y="0"
                    width="100"
                    height="100"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.6"
                    strokeDasharray={400}
                    strokeDashoffset={400}
                    strokeWidth="2.5"
                  />
                </svg>
              </button>
            </div>
            <div className="mt-24 grid w-full max-w-[34rem] grid-cols-[minmax(0,1fr)] lg:mt-32">
              {clients.map((client, index) => (
                <div
                  key={client.name}
                  ref={(el) => {
                    panelRefs.current[index] = el;
                  }}
                  aria-hidden={index !== activeIndex}
                  inert={index !== activeIndex}
                  className={`col-start-1 row-start-1 flex flex-col items-start gap-24${index === 0 ? '' : ' invisible opacity-0'}`}
                >
                  <p className="text-body-lg text-foreground-muted">
                    {client.line}
                  </p>
                  {index === 0 ? (
                    <Button
                      onClick={handleCopyClaude}
                      theme="surface"
                      size="sm"
                    >
                      {t('home-v3.agent.copy')}
                    </Button>
                  ) : index === 1 ? (
                    <Button
                      href={CURSOR_DEEPLINK}
                      onClick={() => trackMcpInstall('cursor')}
                      theme="surface"
                      size="sm"
                    >
                      {t('home-v3.agent.addCursor')}
                    </Button>
                  ) : (
                    <Button
                      href={VSCODE_LINK}
                      onClick={() => trackMcpInstall('vscode')}
                      theme="surface"
                      size="sm"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('home-v3.agent.addVscode')}
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {FEATURED_TESTIMONIAL ? (
              <RevealText
                as="figure"
                trigger="scroll"
                className="mt-64 flex w-full max-w-[34rem] flex-col gap-24 lg:mt-80"
              >
                <blockquote className="text-body-lg text-foreground-reading">
                  “{FEATURED_TESTIMONIAL.body}”
                </blockquote>
                <figcaption className="flex items-center gap-16">
                  <a
                    href={FEATURED_TESTIMONIAL.studio.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={FEATURED_TESTIMONIAL.studio.name}
                    className="flex size-40 shrink-0 items-center justify-center text-foreground transition-opacity duration-300 ease-(--ease-expo-out) hover:opacity-70"
                  >
                    <FEATURED_TESTIMONIAL.studio.Logo className="size-32" />
                  </a>
                  <div className="flex flex-col gap-2">
                    <span className="text-body-sm font-medium">
                      {FEATURED_TESTIMONIAL.name}
                    </span>
                    <span className="text-body-sm text-foreground-muted">
                      {FEATURED_TESTIMONIAL.role}
                    </span>
                  </div>
                </figcaption>
              </RevealText>
            ) : null}
          </div>
        </div>
        <div
          ref={orbitRef}
          className="relative order-2 col-span-12 mt-24 aspect-square w-[min(52vw,520px)] justify-self-center lg:order-none lg:mt-0 lg:col-span-6 lg:col-start-7"
        >
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            <circle
              cx="50"
              cy="50"
              r="50"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.15"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            aria-hidden="true"
            className="absolute top-0 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 bg-brand"
          />
          <PaintOrb
            index={activeIndex}
            count={clientCount}
            className="absolute inset-[12%]"
          />
          <div className="absolute top-1/2 left-1/2">
            {clients.map((client, index) => {
              const Icon = CLIENT_ICONS[index];

              return (
                <button
                  key={client.name}
                  type="button"
                  ref={(el) => {
                    orbitItemRefs.current[index] = el;
                  }}
                  onClick={() => setActiveIndex(index)}
                  tabIndex={-1}
                  aria-label={client.name}
                  className="text-body-sm absolute top-0 left-0 flex cursor-pointer items-center gap-8 whitespace-nowrap text-foreground"
                >
                  <Icon className="size-20 shrink-0 lg:size-14" />
                  <span className="max-lg:hidden">{client.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
