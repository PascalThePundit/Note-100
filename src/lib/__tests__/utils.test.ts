import { cn } from '@/lib/utils'

describe('utils', () => {
  describe('cn', () => {
        it('should merge class names correctly', () => {
          expect(cn('class1', 'class2').split(' ').sort()).toEqual(['class1', 'class2'].sort())
        })
    
        it('should handle conditional classes', () => {
          expect(cn('class1', true && 'class2', false && 'class3').split(' ').sort()).toEqual(['class1', 'class2'].sort())
        })
    
        it('should merge Tailwind classes correctly', () => {
          // The order is not guaranteed, so we check for inclusion
          const result = cn('px-2 py-1', 'px-4')
          expect(result.includes('px-4')).toBe(true)
          expect(result.includes('py-1')).toBe(true)
        })
    
        it('should handle empty inputs', () => {
          expect(cn()).toBe('')
        })
    
        it('should handle undefined and null values', () => {
          expect(cn('class1', undefined, null, 'class2').split(' ').sort()).toEqual(['class1', 'class2'].sort())
        })
    
        it('should handle object syntax', () => {
          expect(cn({ 'class1': true, 'class2': false })).toBe('class1')
        })
    
        it('should handle array syntax', () => {
          expect(cn(['class1', 'class2']).split(' ').sort()).toEqual(['class1', 'class2'].sort())
        })
  })
})