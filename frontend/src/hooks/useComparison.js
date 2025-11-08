import { useState, useCallback } from 'react';
import apiClient from '../utils/api.js';

const initialState = {
  loading: false,
  error: null,
  result: null,
  progressMessage: null
};

const normalizeResult = (payload) => {
  if (!payload) return null;
  if (payload.comparison) {
    return {
      id: payload.id,
      ...payload.comparison
    };
  }

  return {
    id: payload.id,
    summary: payload.summary,
    comparativeTable: payload.comparativeTable
  };
};

export const useComparison = () => {
  const [state, setState] = useState(initialState);

  const compareDocuments = useCallback(async ({ projectFile, workingFile }) => {
    const formData = new FormData();
    formData.append('projectDoc', projectFile);
    formData.append('workingDoc', workingFile);

    setState((prev) => ({ ...prev, loading: true, error: null, progressMessage: 'Uploading documents…' }));

    try {
      const response = await apiClient.post('/compare', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (!event.total) return;
          const percent = Math.round((event.loaded / event.total) * 100);
          if (percent >= 100) {
            setState((prev) => ({ ...prev, progressMessage: 'Comparing documents…' }));
          } else {
            setState((prev) => ({ ...prev, progressMessage: `Uploading… ${percent}%` }));
          }
        }
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        error: null,
        result: normalizeResult(response.data),
        progressMessage: 'Comparison complete'
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to compare documents';
      setState({ loading: false, error: message, result: null, progressMessage: null });
      throw error;
    }
  }, []);

  const fetchResult = useCallback(async (id) => {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/result/${id}`);
      setState((prev) => ({
        ...prev,
        result: normalizeResult(response.data) || prev.result
      }));
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to retrieve result';
      setState((prev) => ({ ...prev, error: message }));
      return null;
    }
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  return {
    ...state,
    compareDocuments,
    fetchResult,
    reset
  };
};

