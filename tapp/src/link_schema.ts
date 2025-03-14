export default `
extend type User{
    coordinates: GeoPoint
    isRegionalAlly: Boolean!
    nearbyUsers(radius: Float!, skip: Int, take: Int, first: Int, last: Int): [NearbyData!]!
    nearbyPosts(radius: Float!, limit: Int): [GeolocatedPost!]!
}
`;


