/**
 * File: styles.ts
 * Path: src/components/common/forms/dropdown
 */

//src/components/common/forms/dropdown/styles.ts
export const dropdownStyles = {
    container: 'relative space-y-1',
    
    label: {
      wrapper: 'flex items-center gap-2 mb-1',
      text: 'text-sm font-medium text-gray-700',
      required: 'text-red-500 ml-1'
    },
    
    button: {
      base: `
        w-full 
        flex 
        justify-between 
        items-center 
        border 
        rounded-lg 
        p-3
        shadow-sm
        transition-all
        duration-200
        disabled:cursor-not-allowed
        disabled:opacity-50
      `,
      
      states: {
        enabled: 'border-gray-300 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400',
        disabled: 'bg-gray-50 border-gray-200 text-gray-700'
      },
      
      content: {
        text: 'text-left flex-1',
        icon: 'h-4 w-4 opacity-50 ml-2 flex-shrink-0'
      }
    },
    
    error: 'text-sm text-red-500 mt-1',
    
    dropdown: {
      container: 'absolute z-50 w-full bg-white border rounded-lg shadow-lg',
      top: 'mt-1 top-full',
      bottom: 'bottom-full mb-1',
      
      search: {
        wrapper: 'p-2 border-b',
        container: 'relative',
        icon: 'absolute left-2 top-2.5 h-4 w-4 text-gray-400',
        input: 'w-full pl-8 pr-4 py-2 border rounded-md focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400'
      },
      
      options: {
        container: 'overflow-auto',
        maxHeight: 'max-h-[60vh]', // Use viewport-based height for mobile
        
        button: {
          base: 'w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2',
          checkIcon: {
            wrapper: 'w-4 flex-shrink-0',
            icon: 'h-4 w-4 text-emerald-500'
          },
          content: {
            wrapper: 'flex-1 min-w-0',
            label: 'font-medium truncate',
            description: 'text-sm text-gray-500 truncate'
          }
        },
        
        empty: 'p-4 text-center text-gray-500',
        loading: 'p-4 text-center text-gray-500'
      }
    }
  } as const;