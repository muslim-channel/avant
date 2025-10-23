import { useState, useCallback } from 'react';
import { Snackbar, Alert } from '@mui/material';

const useSnack = () => {
  const [snackState, setSnackState] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const showSnack = useCallback((message, severity = 'info') => {
    setSnackState({
      open: true,
      message,
      severity,
    });
  }, []);

  const hideSnack = useCallback(() => {
    setSnackState((prev) => ({
      ...prev,
      open: false,
    }));
  }, []);

  const SnackbarComponent = () => (
    <Snackbar
      key={1}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      open={snackState.open}
      autoHideDuration={5000}
      onClose={hideSnack}
    >
      <Alert
        onClose={hideSnack}
        severity={snackState.severity}
        sx={{ width: "100%" }}
      >
        {snackState.message}
      </Alert>
    </Snackbar>
  );

  return {
    showSnack,
    hideSnack,
    SnackbarComponent,
  };
};

export default useSnack;