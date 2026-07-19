/**
 * Tiny className joiner (shadcn-style `cn`) so pasted shadcn/ui components
 * keep working without pulling in clsx + tailwind-merge.
 */
export function cn(
	...classes: Array<string | false | null | undefined>
): string {
	return classes.filter(Boolean).join(' ')
}
