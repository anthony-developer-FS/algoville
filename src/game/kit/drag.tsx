import React, { ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';

type Rect = { x: number; y: number; w: number; h: number };

/** Pure hit test: the first zone whose window rectangle holds the point. */
export function zoneAt(zones: [string, Rect][], x: number, y: number): string | null {
  for (const [id, r] of zones) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  return null;
}

/**
 * Drop zones for drag-and-drop, built on React Native's own PanResponder so it needs no native
 * library and works the same on web, Android and iOS. Every drag game also keeps tap-to-place
 * (`useTapToPlace`), which is the keyboard and screen-reader path.
 */
export function useDropZones() {
  const refs = useRef(new Map<string, HostInstance | null>());
  const rects = useRef(new Map<string, Rect>());
  const [over, setOver] = useState<string | null>(null);

  const zoneRef = useCallback((id: string) => (v: HostInstance | null) => {
    refs.current.set(id, v);
  }, []);

  /** Re-measure every zone in window coordinates, so a scrolled page still hits right. */
  const measure = useCallback(() => {
    refs.current.forEach((v, id) => {
      v?.measureInWindow((x, y, w, h) => rects.current.set(id, { x, y, w, h }));
    });
  }, []);

  const hit = useCallback((x: number, y: number) => zoneAt([...rects.current.entries()], x, y), []);
  return { zoneRef, measure, hit, over, setOver };
}

export type DropZones = ReturnType<typeof useDropZones>;

/**
 * Wraps a tappable card so it can also be dragged. A short press stays a tap (handled by the
 * child), and a move past a few pixels turns into a drag. Dropping over a zone calls onDrop with
 * its id; dropping anywhere else springs the card home.
 */
export function Draggable({
  zones,
  onDrop,
  disabled,
  children,
  style,
}: {
  zones: DropZones;
  onDrop(zone: string): void;
  disabled?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [dragging, setDragging] = useState(false);
  const latest = useRef({ zones, onDrop, disabled });
  latest.current = { zones, onDrop, disabled };

  const responder = useMemo(() => {
    const far = (dx: number, dy: number) => Math.abs(dx) + Math.abs(dy) > 8;
    const home = () => Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => !latest.current.disabled && far(g.dx, g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) => !latest.current.disabled && far(g.dx, g.dy),
      onPanResponderGrant: () => {
        latest.current.zones.measure();
        setDragging(true);
      },
      onPanResponderMove: (_, g) => {
        pan.setValue({ x: g.dx, y: g.dy });
        latest.current.zones.setOver(latest.current.zones.hit(g.moveX, g.moveY));
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => {
        const z = latest.current.zones.hit(g.moveX, g.moveY);
        latest.current.zones.setOver(null);
        setDragging(false);
        if (z) {
          pan.setValue({ x: 0, y: 0 });
          latest.current.onDrop(z);
        } else home();
      },
      onPanResponderTerminate: () => {
        latest.current.zones.setOver(null);
        setDragging(false);
        home();
      },
    });
  }, [pan]);

  return (
    <Animated.View
      {...responder.panHandlers}
      style={[
        style,
        { transform: pan.getTranslateTransform(), zIndex: dragging ? 50 : 1, elevation: dragging ? 8 : 0 },
        dragging && { opacity: 0.92 },
        Platform.OS === 'web' && ({ touchAction: 'none', userSelect: 'none', cursor: dragging ? 'grabbing' : 'grab' } as any),
      ]}
    >
      {children}
    </Animated.View>
  );
}
