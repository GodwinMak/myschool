import React from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView, ScrollViewProps, Text as RNText,
  TextInput, TextInputProps, TextProps, View, ViewProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SHADOW = { shadowColor: '#0f2744', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 };

/** Text that picks the Lexend weight from its className. */
export function Text({ style, className = '', ...p }: TextProps & { className?: string }) {
  const f = /font-bold/.test(className) ? 'Lexend_700Bold'
    : /font-semibold/.test(className) ? 'Lexend_600SemiBold'
    : /font-medium/.test(className) ? 'Lexend_500Medium' : 'Lexend_400Regular';
  return <RNText {...p} className={className} style={[{ fontFamily: f }, style]} />;
}

export function Card({ style, className = '', ...p }: ViewProps & { className?: string }) {
  return <View {...p} style={[SHADOW, style]} className={`rounded-2xl bg-card dark:bg-card-dark ${className}`} />;
}

export function IconBtn({ name, onPress, color = '#0d141b', size = 24 }: { name: any; onPress?: () => void; color?: string; size?: number }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} className="h-10 w-10 items-center justify-center rounded-full active:bg-slate-100">
      <Ionicons name={name} size={size} color={color} />
    </Pressable>
  );
}

export function Header({ title, sub, left, right }: { title: string; sub?: string; left?: React.ReactNode; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8 }} className="bg-card dark:bg-card-dark px-4 pb-3 flex-row items-center border-b border-slate-100 dark:border-slate-800">
      <View className="w-10 items-start">{left}</View>
      <View className="flex-1 items-center">
        <Text className="text-lg font-bold text-main dark:text-main-dark" numberOfLines={1}>{title}</Text>
        {!!sub && <Text className="text-xs text-sub dark:text-sub-dark" numberOfLines={1}>{sub}</Text>}
      </View>
      <View className="w-10 items-end">{right}</View>
    </View>
  );
}

/** Standard scrolling page: optional big title block, pull-to-refresh, padded content. */
export function Screen({
  title, sub, headerSub, left, right, onRefresh, refreshing, children, ...rest
}: { title?: string; sub?: string; headerSub?: string; left?: React.ReactNode; right?: React.ReactNode; onRefresh?: () => void; refreshing?: boolean } & ScrollViewProps) {
  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      {title ? <Header title={title} sub={headerSub} left={left} right={right} /> : null}
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
        {...rest}
      >
        {sub ? <Text className="text-base text-sub dark:text-sub-dark">{sub}</Text> : null}
        {children}
      </ScrollView>
    </View>
  );
}

export function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="flex-row items-center justify-between mt-2">
      <Text className="text-xl font-bold text-main dark:text-main-dark">{title}</Text>
      {action ? <Pressable onPress={onAction}><Text className="text-primary font-semibold text-base">{action}</Text></Pressable> : null}
    </View>
  );
}

export const H = ({ children }: { children: React.ReactNode }) => (
  <Text className="text-xs font-bold uppercase tracking-widest text-sub dark:text-sub-dark mt-2">{children}</Text>
);
export const T = ({ className = '', ...p }: TextProps & { className?: string }) => (
  <Text {...p} className={`text-main dark:text-main-dark ${className}`} />
);
export const Muted = ({ className = '', ...p }: TextProps & { className?: string }) => (
  <Text {...p} className={`text-sub dark:text-sub-dark text-sm ${className}`} />
);

export const Loading = () => (
  <View className="py-10 items-center"><ActivityIndicator color="#2b8cee" /></View>
);
export const Empty = ({ text }: { text: string }) => (
  <View className="p-6"><Text className="text-center text-sub dark:text-sub-dark">{text}</Text></View>
);
export const ErrorBox = ({ text }: { text: string }) => (
  <View className="rounded-xl bg-red-50 border border-red-200 p-3"><Text className="text-red-700 text-sm">{text}</Text></View>
);

export function Button({
  title, onPress, icon, variant = 'primary', loading, disabled,
}: { title: string; onPress?: () => void; icon?: any; variant?: 'primary' | 'outline' | 'danger'; loading?: boolean; disabled?: boolean }) {
  const off = disabled || loading;
  const bg = variant === 'danger' ? 'bg-red-600'
    : variant === 'outline' ? 'border border-slate-300 dark:border-slate-600 bg-card dark:bg-card-dark' : 'bg-primary';
  const fg = variant === 'outline' ? 'text-main dark:text-main-dark' : 'text-white';
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={variant === 'primary' ? { shadowColor: '#2b8cee', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 } : undefined}
      className={`h-14 rounded-xl items-center justify-center flex-row active:opacity-80 ${bg} ${off ? 'opacity-60' : ''}`}
    >
      {loading ? <ActivityIndicator color={variant === 'outline' ? '#2b8cee' : '#fff'} /> : (
        <>
          <Text className={`text-base font-bold ${fg}`}>{title}</Text>
          {icon ? <Ionicons name={icon} size={20} color={variant === 'outline' ? '#2b8cee' : '#fff'} style={{ marginLeft: 8 }} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function Input({ label, icon, right, ...p }: TextInputProps & { label?: string; icon?: any; right?: React.ReactNode }) {
  return (
    <View>
      {label ? <Text className="text-sm font-semibold text-main dark:text-main-dark mb-2 ml-1">{label}</Text> : null}
      <View className="flex-row items-center h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-card-dark px-4">
        {icon ? <Ionicons name={icon} size={20} color="#94a3b8" style={{ marginRight: 8 }} /> : null}
        <TextInput
          placeholderTextColor="#94a3b8"
          {...p}
          style={[{ fontFamily: 'Lexend_400Regular' }, p.style]}
          className="flex-1 text-base text-main dark:text-main-dark h-full"
        />
        {right}
      </View>
    </View>
  );
}

export function SearchBox({ value, onChangeText, placeholder = 'Search' }: { value: string; onChangeText: (t: string) => void; placeholder?: string }) {
  return (
    <View className="flex-row items-center h-12 rounded-xl bg-slate-100 dark:bg-card-dark px-3">
      <Ionicons name="search" size={20} color="#94a3b8" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        autoCapitalize="none"
        autoCorrect={false}
        style={{ fontFamily: 'Lexend_400Regular' }}
        className="flex-1 ml-2 text-base text-main dark:text-main-dark"
      />
      {value ? <Pressable onPress={() => onChangeText('')}><Ionicons name="close-circle" size={20} color="#94a3b8" /></Pressable> : null}
    </View>
  );
}

export interface Item<V = string> { value: V; label: string }

export function Chips<V extends string | number>({ items, value, onChange }: { items: Item<V>[]; value: V; onChange: (v: V) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <Pressable key={String(it.value)} onPress={() => onChange(it.value)}
            className={`px-4 py-2 rounded-full ${on ? 'bg-primary' : 'bg-card dark:bg-card-dark border border-slate-200 dark:border-slate-700'}`}>
            <Text className={`text-sm font-medium ${on ? 'text-white' : 'text-main dark:text-main-dark'}`}>{it.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Segmented<V extends string | number>({ items, value, onChange }: { items: Item<V>[]; value: V; onChange: (v: V) => void }) {
  return (
    <View className="flex-row bg-slate-100 dark:bg-card-dark rounded-xl p-1">
      {items.map((it) => {
        const on = it.value === value;
        return (
          <Pressable key={String(it.value)} onPress={() => onChange(it.value)}
            className={`flex-1 h-10 rounded-lg items-center justify-center ${on ? 'bg-card dark:bg-background-dark' : ''}`}>
            <Text className={`font-semibold ${on ? 'text-primary' : 'text-sub dark:text-sub-dark'}`}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Avatar({ name, size = 44, online, group }: { name?: string; size?: number; online?: boolean; group?: boolean }) {
  const ini = (name || '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2 }} className={`items-center justify-center ${group ? 'bg-emerald-100' : 'bg-primary-soft'}`}>
      {group ? <Ionicons name="people" size={size * 0.5} color="#059669" />
        : <Text className="font-bold text-primary" style={{ fontSize: size * 0.38 }}>{ini || '?'}</Text>}
      {online ? <View style={{ width: 12, height: 12, borderRadius: 6 }} className="absolute right-0 bottom-0 bg-green-500 border-2 border-white" /> : null}
    </View>
  );
}

const TONES: Record<string, string> = {
  green: 'bg-green-100 text-green-700', red: 'bg-red-100 text-red-700', amber: 'bg-amber-100 text-amber-700',
  slate: 'bg-slate-100 text-slate-600', blue: 'bg-blue-100 text-blue-700',
};
export function Pill({ label, tone = 'slate' }: { label: string; tone?: keyof typeof TONES | string }) {
  const [bg, fg] = (TONES[tone] ?? TONES.slate).split(' ');
  return (
    <View className={`px-2.5 py-1 rounded-md ${bg}`}><Text className={`text-xs font-bold ${fg}`}>{label}</Text></View>
  );
}

export const feePill = (status: string) =>
  ({ PAID: { label: 'Paid', tone: 'green' }, PARTIAL: { label: 'Part paid', tone: 'amber' }, OVERDUE: { label: 'Overdue', tone: 'red' } } as any)[status]
  ?? { label: 'Unpaid', tone: 'slate' };

export function Stat({ icon, label, value, sub, compact, tone }: { icon?: any; label: string; value: React.ReactNode; sub?: string; compact?: boolean; tone?: 'green' | 'red' }) {
  if (compact) {
    return (
      <View className="flex-1 rounded-xl bg-slate-50 dark:bg-background-dark p-3">
        <Text className="text-xs text-sub dark:text-sub-dark">{label}</Text>
        <Text className={`text-sm font-bold mt-1 ${tone === 'green' ? 'text-green-600 dark:text-green-500' : tone === 'red' ? 'text-red-600 dark:text-red-500' : 'text-main dark:text-main-dark'}`} numberOfLines={1}>{value}</Text>
      </View>
    );
  }
  return (
    <Card className="flex-1 p-4">
      {icon ? <View className="h-10 w-10 rounded-xl bg-primary-soft items-center justify-center mb-3"><Ionicons name={icon} size={22} color="#2b8cee" /></View> : null}
      <Text className="text-xs text-sub dark:text-sub-dark">{label}</Text>
      <Text className="text-xl font-bold mt-1 text-main dark:text-main-dark" numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      {!!sub && <Text className="text-xs text-sub dark:text-sub-dark mt-0.5">{sub}</Text>}
    </Card>
  );
}

export function Row({ icon, title, sub, onPress, disabled, tint = '#2b8cee', bg = 'bg-primary-soft', right, wrap }: {
  icon?: any; title: string; sub?: string; onPress?: () => void; disabled?: boolean; tint?: string; bg?: string; right?: React.ReactNode;
  /** Let the subtitle wrap onto several lines and use a bold title. */
  wrap?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} className="flex-row items-center px-4 py-3.5 active:opacity-70">
      {icon ? <View className={`${wrap ? 'h-10 w-10' : 'h-11 w-11'} rounded-xl items-center justify-center mr-3 ${bg}`}><Ionicons name={icon} size={22} color={tint} /></View> : null}
      <View className="flex-1 pr-2">
        <Text className={`${wrap ? 'font-bold text-base' : 'font-semibold'} text-main dark:text-main-dark`} numberOfLines={1}>{title}</Text>
        {!!sub && <Muted numberOfLines={wrap ? undefined : 1}>{sub}</Muted>}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={20} color="#94a3b8" /> : null)}
    </Pressable>
  );
}

export function Divided({ children }: { children: React.ReactNode }) {
  const kids = React.Children.toArray(children);
  return <>{kids.map((k, i) => <View key={i} className={i ? 'border-t border-slate-100 dark:border-slate-700' : ''}>{k}</View>)}</>;
}

/** Client-side paging for long lists. */
export function useLoadMore<T>(list: T[], step = 30) {
  const [n, setN] = React.useState(step);
  React.useEffect(() => setN(step), [list.length, step]);
  return { shown: list.slice(0, n), hasMore: list.length > n, more: () => setN((x) => x + step) };
}
export function LoadMore({ hasMore, onPress }: { hasMore: boolean; onPress: () => void }) {
  if (!hasMore) return null;
  return (
    <Pressable onPress={onPress} className="self-center px-6 py-3 rounded-full bg-primary-soft my-3">
      <Text className="text-primary font-semibold">Load more</Text>
    </Pressable>
  );
}
