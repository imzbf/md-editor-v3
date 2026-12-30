import { ComputedRef, defineComponent, inject } from 'vue';
import Icon from '~/components/Icon';
import { prefix } from '~/config';
import { CHANGE_FULL_SCREEN } from '~/static/event-name';
import { SettingType, StaticTextDefaultValue } from '~/type';
import bus from '~/utils/event-bus';

const ToolbarFullscreen = defineComponent({
  name: 'ToolbarFullscreen',
  setup() {
    const editorId = inject('editorId') as string;
    const ult = inject('usedLanguageText') as ComputedRef<StaticTextDefaultValue>;
    const disabled = inject<ComputedRef<boolean>>('disabled');
    const showToolbarName = inject<ComputedRef<boolean>>('showToolbarName');
    const setting = inject('setting') as ComputedRef<SettingType>;

    return () => (
      <button
        class={[
          `${prefix}-toolbar-item`,
          setting.value.fullscreen && `${prefix}-toolbar-active`,
          disabled?.value && `${prefix}-disabled`
        ]}
        title={ult.value.toolbarTips?.fullscreen}
        aria-label={ult.value.toolbarTips?.fullscreen}
        disabled={disabled?.value}
        onClick={() => {
          bus.emit(editorId, CHANGE_FULL_SCREEN);
        }}
        type="button"
      >
        <Icon name={setting.value.fullscreen ? 'fullscreen-exit' : 'fullscreen'} />

        {showToolbarName?.value && (
          <div class={`${prefix}-toolbar-item-name`}>
            {ult.value.toolbarTips?.fullscreen}
          </div>
        )}
      </button>
    );
  }
});

export default ToolbarFullscreen;
