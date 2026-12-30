import { ComputedRef, defineComponent, inject } from 'vue';
import { useBarRender } from '../Toolbar/composition';
import { prefix } from '~/config';
import { ToolbarNames } from '~/type';

export default defineComponent({
  name: 'FloatingToolbar',
  setup() {
    const floatingToolbars = inject('floatingToolbars') as ComputedRef<
      Array<ToolbarNames>
    >;

    const { barRender } = useBarRender();

    return () => (
      <div class={`${prefix}-floating-toolbar`}>
        {floatingToolbars.value.map((barItem) => {
          return barRender(barItem);
        })}
      </div>
    );
  }
});
