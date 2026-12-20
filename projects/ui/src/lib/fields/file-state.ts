import { nonEmpty } from '../foundations/text';

export type RubyFileItemState = 'uploading' | 'done' | 'error';

/**
 * @internal The state of a file from its upload progress and error, shared by file items and
 * attachments: an error wins, a progress below 1 is uploading, anything else is done.
 */
export function rubyFileState(progress: number | null, error: string | null): RubyFileItemState {
  if (nonEmpty(error) !== undefined) {
    return 'error';
  }
  return progress !== null && progress < 1 ? 'uploading' : 'done';
}
