# Component configuration

Keep existing defaults and import paths. The app can opt into new behavior on individual
components. See [the decisions](../decisions.md) for live localization, dismissal and who
owns application state.

## Playground controls

Use each component's existing Playground. The controls below change the example and its
generated code. Keep dependent settings hidden until their parent setting applies. Use switches
for booleans, number fields for limits and selects for fixed choices. Reuse existing controls
where the Playground already exposes a setting. Data, callbacks and custom templates belong
in the guide examples.

| Playground | Control | What it demonstrates |
| --- | --- | --- |
| Form controls | Read only | Keep the value in the form while preventing edits |
| Command menu and Tag input | Filter | Switch between local ranking and the supplied order |
| Command menu, Tag input and Model picker | Loading | Show pending results |
| Select, Combobox, Multi-select and date and time fields | Clearable | Allow clearing a value |
| Combobox and Multi-select | Search icon | Show or hide the magnifier |
| Combobox and Multi-select | Open on focus | Choose when the panel opens |
| Multi-select | Visible chips | Fold excess chips into a count |
| Multi-select and Tag input | Maximum | Limit the number of selected values |
| Tag input | Add on blur | Commit unfinished text when focus leaves |
| Tag input | Allow new tags | Accept entries outside the suggestions |
| Calendar and date pickers | Month and year navigation | Jump to a distant date |
| Range calendar and date range picker | Months | Compare one and two months |
| Date range picker | Look | Try keyboard date entry |
| Time field | Minute step | Change the increment for the arrow keys |
| Time field | Seconds | Include seconds in the value |
| Table | Select on row click | Separate opening a row from checking it |
| Table and Tree | Selection mode | Choose one or several items |
| Tree | Expand on select | Decide whether selecting a folder opens it |
| Virtual list | Anchor | Follow new rows at the bottom or start at the top |
| Virtual list | Reach threshold | Set how close to an edge the list requests more rows |
| Line, area, bar and donut charts | Selectable | Pin a point with the pointer or keyboard |
| Pagination | Mode | Try navigation without a known total |
| Pagination | Has previous | Enable the previous cursor page |
| Pagination | Has next | Enable the next cursor page |
| Tabs | Keep mounted | Retain the state of inactive lazy panels |
| Tabs | Notes | Type a draft and check whether it survives a tab change |
| Drawer | Modal | Compare an inspection panel with a blocking drawer |
| Dialog | Modal | Keep the page usable while the dialog is open |
| Sidebar | Unread | Mark an item without changing its count |
| Sidebar and Prompt composer | Disabled | Prevent interaction |
| Save bar | Disable save | Keep Discard available while Save is unavailable |
| Prompt composer | Clear on send | Retain a draft after sending |
| Prompt composer | Submit on | Switch between Enter and a modified Enter |
| Prompt composer | Maximum length | Limit draft length |
| File upload | Maximum files | Limit a batch |
| File upload and Attachment | Retry on error | Retry a failed upload |
| Attachment | Progress | Show the upload percentage |
| Video | Controls | Show or hide playback controls |
| Video | Idle delay | Set how long controls stay visible |
| Lightbox | Media | Open a photo or a video from the same thumbnail |
| Carousel | Pause on | Choose which interactions pause automatic playback |

Exercise state models through the example itself where a second switch would fight the same
interaction. For example, use a picker's own trigger to open and close it.
