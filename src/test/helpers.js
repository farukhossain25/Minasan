export function completeOnboardingForTests() {
  localStorage.setItem('minasan_onboarding_v1', JSON.stringify({
    version: 1,
    prefectureId: 'tokyo',
    selectedAt: new Date().toISOString(),
    videoCompleted: true,
    completedAt: new Date().toISOString(),
    completionReason: 'video',
  }));
}

export function resetOnboardingForTests() {
  localStorage.removeItem('minasan_onboarding_v1');
}
