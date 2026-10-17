import { Button as MuiButton, type ButtonProps as MuiButtonProps } from '@mui/material';

export interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'color' | 'size'> {
  /** The one main action of a page or form: filled. */
  primary?: boolean;
  /** Red text and border, for actions that take something away. */
  danger?: boolean;
  /** Compact, for buttons inside rows, the drawer and toasts. */
  small?: boolean;
}

/** SimBox's button: MUI's Button with three switches instead of variant, color and size. */
export function Button({ primary, danger, small, type = 'button', ...rest }: ButtonProps) {
  return (
    <MuiButton
      variant={primary ? 'contained' : 'outlined'}
      color={danger ? 'error' : primary ? 'primary' : 'inherit'}
      size={small ? 'small' : 'medium'}
      type={type}
      {...rest}
    />
  );
}
