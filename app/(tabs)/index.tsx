// ─────────────────────────────────────────────────────────────
 
// app/(tabs)/index.tsx  ← App layer: solo importa de pages/
import { HomeScreen } from '@pages/home/ui/HomeScreen';
import { FlowScreenTransition } from '@shared/ui';

export default function ProyectosTab() {
  return (
    <FlowScreenTransition route="proyectos">
      <HomeScreen />
    </FlowScreenTransition>
  );
}
 
// ─────────────────────────────────────────────────────────────
 
