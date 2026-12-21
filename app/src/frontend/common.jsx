// Shared by the panel, the SCAR list and the setup page: dates, lozenge colours, and the first-run tour.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonGroup, Inline, Lozenge, Stack, Text as ForgeText, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';

/** Text without a paragraph's own margins, so the space between lines is only what the Stack around it says. */
export const Text = (props) => <ForgeText as="span" {...props} />;

export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const fmtWhen = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const TONES = ['success', 'moved', 'removed', 'inprogress', 'new'];
/** The SCAR's state, with the same words and colours on every screen. */
export const StateLozenge = ({ label, type, isBold }) => <Lozenge appearance={TONES.includes(type) ? type : 'default'} isBold={isBold}>{label}</Lozenge>;

const tourCard = xcss({ backgroundColor: 'color.background.discovery', borderRadius: 'radius.medium', padding: 'space.200' });
const dot = { width: '8px', height: '8px', borderRadius: 'radius.full' };
const dotOff = xcss({ ...dot, backgroundColor: 'color.background.neutral' });
const dotOn = xcss({ ...dot, backgroundColor: 'color.background.discovery.bold' });
const plain = xcss({ width: '100%' });
const outlined = xcss({ width: '100%', padding: 'space.100', borderWidth: 'border.width.selected', borderStyle: 'solid', borderRadius: 'radius.medium', borderColor: 'color.border.discovery' });

/**
 * Opens by itself the first time a person sees a screen; the backend remembers that per account. `steps` is
 * [{ id, title, text }]. If storage can't be reached the tour simply stays closed.
 */
export function useTour(screen, steps, ready) {
  const [at, setAt] = useState(null);
  const asked = useRef(false);
  useEffect(() => {
    if (!ready || asked.current) return;
    asked.current = true;
    invoke('openTour', { screen }).then((r) => { if (r?.show) setAt(0); }).catch(() => {});
  }, [ready, screen]);
  const start = useCallback(() => setAt(0), []);
  const end = useCallback(() => setAt(null), []);
  return { step: at === null ? null : steps[at] || null, at, total: steps.length, start, end, go: setAt };
}

/** The tour itself: one step at a time, at the top of the screen, with a way out at every step. */
export function TourCard({ tour }) {
  const { step, at, total } = tour;
  if (!step) return null;
  const last = at === total - 1;
  return (
    <Box xcss={tourCard}>
      <Stack space="space.150">
        <Stack space="space.050">
          <Text weight="bold">{step.title}</Text>
          <Text>{step.text}</Text>
        </Stack>
        <Inline spread="space-between" alignBlock="center" shouldWrap>
          <Inline space="space.075" alignBlock="center">
            {Array.from({ length: total }, (_, n) => <Box key={n} xcss={n === at ? dotOn : dotOff} />)}
          </Inline>
          <ButtonGroup>
            {last ? null : <Button appearance="subtle" spacing="compact" onClick={tour.end}>Skip</Button>}
            {at > 0 ? <Button appearance="subtle" spacing="compact" onClick={() => tour.go(at - 1)}>Back</Button> : null}
            <Button appearance="primary" spacing="compact" onClick={() => (last ? tour.end() : tour.go(at + 1))}>{last ? 'Done' : 'Next'}</Button>
          </ButtonGroup>
        </Inline>
      </Stack>
    </Box>
  );
}

/** Outlines its content while the tour describes it. */
export const Spot = ({ tour, id, children }) => <Box xcss={tour.step?.id === id ? outlined : plain}>{children}</Box>;
