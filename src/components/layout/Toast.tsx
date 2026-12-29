import { AnimatePresence, motion } from 'framer-motion';
import { useWorkspace } from '../../context/workspace';

export function Toast() {
  const { toast } = useWorkspace();
  return (
    <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-[12.5px] font-medium shadow-lg"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
  );
}
