import * as tf from '@tensorflow/tfjs';

const normalize = (values) => [
  values[0] / 12,
  values[1] / 10,
  values[2] / 10,
  values[3] / 16,
  values[4] / 4,
  values[5] / 4,
  values[6] / 4,
  values[7] / 10,
  values[8] / 4,
  values[9] / 10,
];

const randomIn = (min, max) => min + Math.random() * (max - min);

const buildSyntheticTrainingData = () => {
  const features = [];
  const labels = [];

  for (let i = 0; i < 100; i += 1) {
    features.push(normalize([randomIn(0, 4.9), randomIn(7.1, 10), randomIn(7.1, 10), randomIn(10.1, 16), randomIn(1, 1.9), randomIn(1, 1.9), randomIn(1, 1.9), randomIn(7.1, 10), randomIn(1, 1.9), randomIn(1, 2.9)]));
    labels.push([0, 0, 1]);

    features.push(normalize([randomIn(7.1, 12), randomIn(1, 3.9), randomIn(1, 3.9), randomIn(0, 6.9), randomIn(3.1, 4), randomIn(3.1, 4), randomIn(3.1, 4), randomIn(1, 3.9), randomIn(3.1, 4), randomIn(7.1, 10)]));
    labels.push([1, 0, 0]);

    features.push(normalize([randomIn(4, 8), randomIn(3, 7), randomIn(3, 7), randomIn(6, 10), randomIn(2, 3.5), randomIn(2, 3.5), randomIn(2, 3.5), randomIn(3, 7), randomIn(2, 3.5), randomIn(3, 7)]));
    labels.push([0, 1, 0]);
  }

  return {
    xs: tf.tensor2d(features),
    ys: tf.tensor2d(labels),
  };
};

export const trainAndPredict = async (userAnswers) => {
  let model;
  let tensors;

  try {
    model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [10], units: 16, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 3, activation: 'softmax' }));

    model.compile({ optimizer: 'adam', loss: 'categoricalCrossentropy', metrics: ['accuracy'] });

    tensors = buildSyntheticTrainingData();
    await model.fit(tensors.xs, tensors.ys, { epochs: 150, batchSize: 32, validationSplit: 0.2, verbose: 0 });

    const input = tf.tensor2d([normalize(userAnswers)]);
    const prediction = model.predict(input);
    const scores = Array.from(await prediction.data());

    input.dispose();
    prediction.dispose();

    const max = Math.max(...scores);
    const index = scores.indexOf(max);
    const risk = ['Low', 'Medium', 'High'][index];
    const confidence = Number((max * 100).toFixed(1));

    return {
      risk,
      score: confidence,
      confidence,
      dimensions: {
        sleepRecovery: Number(((userAnswers[0] / 12) * 10).toFixed(1)),
        workIntensity: Number((((userAnswers[1] + userAnswers[3]) / 2 / 10) * 10).toFixed(1)),
        emotionalState: Number((((userAnswers[2] + userAnswers[7]) / 2 / 10) * 10).toFixed(1)),
        socialConnection: Number((((userAnswers[5] + userAnswers[6]) / 2 / 4) * 10).toFixed(1)),
        motivationJoy: Number((((userAnswers[9] + userAnswers[8]) / 2 / 10) * 10).toFixed(1)),
      },
    };
  } catch (error) {
    console.error('Burnout ML error:', error);
    throw new Error('We had trouble analyzing your assessment. Please retry.');
  } finally {
    if (tensors?.xs) tensors.xs.dispose();
    if (tensors?.ys) tensors.ys.dispose();
    if (model) model.dispose();
  }
};
