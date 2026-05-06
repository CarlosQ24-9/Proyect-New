// app/(tabs)/registro.tsx
import { RegistroScreen } from '@pages/registro/ui/RegistroScreen';
import { FlowScreenTransition } from '@shared/ui';

export default function RegistroTab() {
  return (
    <FlowScreenTransition route="registro">
      <RegistroScreen />
    </FlowScreenTransition>
  );
}
