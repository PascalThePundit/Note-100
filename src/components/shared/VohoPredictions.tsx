'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PredictionResult } from '@/lib/questionAnalysis';

interface VohoPredictionsProps {
  courseCode: string;
}

export default function VohoPredictions({ courseCode }: VohoPredictionsProps) {
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const response = await fetch(`/api/voho/predictions?courseCode=${courseCode}`);
        if (!response.ok) {
          const error = await response.json();
          if (error.upgradeUrl) {
            // Redirect to pricing page for non-Prime users
            window.location.href = error.upgradeUrl;
            return;
          }
          throw new Error(error.error || 'Failed to fetch predictions');
        }
        const data = await response.json();
        setPredictions(data.predictions);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [courseCode]);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-500">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Voho's Exam Predictions</h2>
      {predictions.map((prediction, index) => (
        <Card key={index}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-lg font-semibold">
                {prediction.predictedTopic}
              </CardTitle>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                AI Insight
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    Confidence
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    {Math.round(prediction.confidence * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${prediction.confidence * 100}%` }}
                  />
                </div>
              </div>
              <p className="text-gray-600">{prediction.explanation}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}