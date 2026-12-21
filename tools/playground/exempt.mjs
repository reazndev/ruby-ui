// Options a playground leaves out on purpose, as `Class.member`, with the reason.
export const EXEMPT = {
  'RubySidebar.open': 'The phone drawer state; the drawer trigger in the demo opens it.',
  'RubySidebarItem.category':
    'Only turns a category row back into a plain button; the first example shows the category.',
  'RubyAccordionItem.level':
    'The heading level only changes ARIA and document structure; nothing on screen changes.',
  'RubyCheckbox.required': 'Only feeds form validation; the checkbox looks the same.',
  'RubySwitch.required': 'Only feeds form validation; the switch looks the same.',
  'RubySlidingNumber.max':
    'Only matters for numbers that wrap, like a clock; the demo counter never wraps.',
  'RubyStep.hasError':
    'Ruby draws no error state; the CDK only uses it for an indicator icon Ruby does not render.',
  'RubyCalendar.autofocus': 'Only acts when a popover or sheet opens the calendar.',
  'RubyHoverExpandGallery.active': 'The gallery moves this index itself on hover.',
  'RubyExpandGallery.active': 'The gallery moves this index itself on hover, focus and click.',
  'RubyMorphDialog.open': 'Opened by clicking the card; the open dialog covers any control for it.',
  'RubyMorphPopover.open':
    'Opened by its trigger; an outside press closes it, so a switch would fight it.',
  'RubyLazy.height':
    'Page plumbing with no showcase page; the height only reserves space before the content renders.',
  'RubySelect.open':
    'The open state; clicking the trigger opens the list, so a switch would fight it.',
  'RubyAvatar.crossOrigin':
    'A network setting for images from another origin; the demo images look the same.',
  'RubyImage.crossOrigin':
    'A network setting for images from another origin; the demo images look the same.',
  'RubyLightbox.crossOrigin':
    'A network setting for images from another origin; the demo images look the same.',
  'RubyVideo.crossOrigin':
    'A network setting for media from another origin; the demo video looks the same.',
  'RubyMultiSelect.open':
    'The open state; clicking the field opens the list, so a switch would fight it.',
  'RubyCombobox.open':
    'The open state; typing or clicking the field opens the list, so a switch would fight it.',
  'RubyAutocomplete.open':
    'The open state; typing in the field opens the list, so a switch would fight it.',
  'RubyDatePicker.open':
    'The open state; clicking the trigger opens the calendar, so a switch would fight it.',
  'RubyDateRangePicker.open':
    'The open state; clicking the trigger opens the calendar, so a switch would fight it.',
  'RubyCommandMenu.open':
    'The open state; the trigger and the shortcut open the palette, so a switch would fight it.',
  'RubyCommandMenu.canClose':
    'A callback that can refuse a dismissal; a switch could only show the always-closable default.',
  'RubyDialogTrigger.canClose':
    'A callback that can refuse a dismissal; a switch could only show the always-closable default.',
  'RubyLightboxGroup.index':
    'The open item; clicking a thumbnail opens it and the viewer moves it, so a control would fight it.',
  'RubyVideo.playing':
    "The play state; the video's own play button changes it, so a switch would fight it.",
  'RubyVideo.muted':
    "The sound state; the video's own mute button changes it, so a switch would fight it.",
};
