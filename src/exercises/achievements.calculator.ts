export interface Achievements {
  inquiry: {
    studyPhenomenon: number;
    explainResearch: number;
  };
  plan: {
    proposeMethodology: number;
    selectMaterial: number;
    outlineSteps: number;
  };
  handling: {
    time: number;
    accuracy: number;
  };
  dataProcessing: {
    suitableVisualize: number;
    graphAnalysis: number;
  };
  reasoning: {
    evaluateHypothesis: number;
  };
  trasnfer: {
    assesStudent: number;
  };
}

export class AchievementsCalculator {
  constructor(readonly score: any) {}
  static get achievements() {
    return {
      inquiry: {
        studyPhenomenon: 3,
        explainResearch: 4,
      },
      plan: {
        proposeMethodology: 1,
        selectMaterial: 2,
        outlineSteps: 2,
      },
      handling: {
        time: 1,
        accuracy: 1,
      },
      dataProcessing: {
        suitableVisualize: 1,
        graphAnalysis: 3,
      },
      reasoning: {
        evaluateHypothesis: 1,
      },
      trasnfer: {
        assesStudent: 2,
      },
    };
  }
}
