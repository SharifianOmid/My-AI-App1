export interface StoryInput {
  storyDuration: string;
  sceneDuration: string;
  imageStyle: string;
  locations: string[];
  storyText: string;
  storyDetails: string;
  characters: string;
  characterDetails: string;
  educationalText: string;
  numScenes: number;
}

export interface Scene {
  sceneNumber: number;
  sceneDescriptionPersian: string;
  imagePromptEnglish: string;
}

export interface StoryboardResponse {
  styleGuideEnglish: string;
  scenes: Scene[];
}