import { LibrosScreen } from '@pages/libros/ui/LibrosScreen';
import { FlowScreenTransition } from '@shared/ui';

export default function LibrosTab() {
  return (
    <FlowScreenTransition route="libros">
      <LibrosScreen />
    </FlowScreenTransition>
  );
}
