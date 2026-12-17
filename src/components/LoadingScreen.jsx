import LandingPage from './LandingPage'

/*
 * The first screen: the hall's loading progress on the welcome page until
 * everything is ready, then its Enter button. The page is drawn, so the same
 * one serves every screen shape.
 */
export default function LoadingScreen(props) {
  return <LandingPage {...props} />
}
