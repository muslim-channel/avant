import React from 'react';
import { TextField, ThemeProvider, createTheme } from '@mui/material';

const CInput = ({ label, type, id, name, value, onChange, required, themeColor, bgColor = "white" }) => {
  const lightenColor = (color, percent) => {
    const num = parseInt(color.replace("#", ""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 + (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 + (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  };

  const lightThemeColor = lightenColor(themeColor, 30);

  const inputTheme = createTheme({
    palette: {
      primary: {
        main: themeColor,
      },
    },
    components: {
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            height: '40px',
            backgroundColor: bgColor,
            borderRadius: '10px',
            '.MuiOutlinedInput-notchedOutline': {
              borderColor: bgColor,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: themeColor,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: themeColor,
            },
            // '&.MuiInputBase-root': {
            //   // backgroundColor: value ? lightenColor(themeColor, 95) : 'transparent',
            //   backgroundColor: value ? "white" : 'transparent',
            // },
          },
          input: {
            padding: '0 14px',
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={inputTheme}>
      <div className="mb-3 w-100">
        <label htmlFor={id} style={{ marginBottom: "-1px", fontSize: "16px" }} className="form-label text-dark ObjectiveRegular">
          {label}
        </label>
        <TextField
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          variant="outlined"
          fullWidth
          size="small"
          className='ObjectiveRegular'
          InputProps={{
            style: {
              height: '40px',
              borderRadius: '10px',
              borderColor: value ? lightThemeColor : 'rgba(0, 0, 0, 0.23)',
            },
          }}
        />
      </div>
    </ThemeProvider>
  );
};

export default CInput;