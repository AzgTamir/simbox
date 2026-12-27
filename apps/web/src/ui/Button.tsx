import { Button as MuiButton, type ButtonProps as MuiButtonProps } from '@mui/material';

interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'color' | 'size'> {
  /** The one main action of a page or form. */
  primary?: boolean;
  /** For actions that take something away. */
  danger?: boolean;
  small?: boolean;
}

/** MUI's Button with three switches instead of variant, color and size. Never submits a form unless asked. */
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
