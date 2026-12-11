import { cloneElement, isValidElement, type ReactElement } from 'react'

type SlotProps = Record<string, unknown>

export function joinClasses(
  ...parts: Array<string | string[] | undefined | null | false>
): string {
  const out: string[] = []
  for (const part of parts) {
    if (!part) continue
    if (Array.isArray(part)) out.push(...part)
    else out.push(part)
  }
  return out.join(' ')
}

/** Chains function refs and object refs (asChild). */
function composeRefs(...refs: Array<unknown>): (node: unknown) => void {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === 'function') (ref as (n: unknown) => void)(node)
      else if (ref && typeof ref === 'object' && 'current' in ref) {
        (ref as { current: unknown }).current = node
      }
    }
  }
}

function composeHandlers(slotHandler?: unknown, childHandler?: unknown) {
  return (...args: unknown[]) => {
    if (typeof slotHandler === 'function') (slotHandler as (...a: unknown[]) => void)(...args)
    if (typeof childHandler === 'function') (childHandler as (...a: unknown[]) => void)(...args)
  }
}

/**
 * Radix-Slot-style merge for `asChild`: instead of rendering a wrapper
 * element, the squish component's className/style/ref and HTML props are
 * merged onto the child element. The child wins on conflicting props;
 * className and style compose; event handlers and refs chain (slot first,
 * child last).
 */
export function renderAsChild(child: ReactElement<SlotProps>, slotProps: SlotProps): ReactElement {
  if (!isValidElement(child)) return child
  const merged: SlotProps = { ...slotProps }
  const childProps = (child.props ?? {}) as SlotProps
  for (const [key, childValue] of Object.entries(childProps)) {
    if (key === 'ref') {
      merged.ref = composeRefs(merged.ref, childValue)
      continue
    }
    if (key === 'className') {
      merged.className = joinClasses(
        merged.className as string | undefined,
        childValue as string | undefined,
      )
      continue
    }
    if (key === 'style') {
      merged.style = {
        ...((merged.style as SlotProps | undefined) ?? {}),
        ...((childValue as SlotProps) ?? {}),
      }
      continue
    }
    if (childValue === undefined) continue
    const slotValue = merged[key]
    if (typeof slotValue === 'function' && typeof childValue === 'function') {
      merged[key] = composeHandlers(slotValue, childValue)
      continue
    }
    merged[key] = childValue
  }
  return cloneElement(child, merged)
}
