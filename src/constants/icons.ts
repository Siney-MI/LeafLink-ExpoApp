import {
    AntDesign,
    Entypo,
    Feather,
    FontAwesome,
    FontAwesome5,
    FontAwesome6,
    Foundation,
    Ionicons,
    MaterialCommunityIcons,
    MaterialIcons,
    Octicons,
} from '@expo/vector-icons';

//kleines icon dictionary
//https://icons.expo.fyi/Index
//vorne wie mans aufruft, dannach kommt die libary der es enstand und hinten muss(!!!) der name genau so angegeben werden wie er in bei expo.icons steht, also womit man ihn in der suche auch findet :)
export const Icons = {
    apple: { Lib: MaterialCommunityIcons, name: 'food-apple-outline' },
    leaf: { Lib: FontAwesome5, name: 'leaf' },
    sick: { Lib: MaterialCommunityIcons, name: 'emoticon-sick-outline' },
    home: { Lib: Feather, name: 'home' },
    camera: { Lib: AntDesign, name: 'camera' },
    stethoscope: { Lib: FontAwesome, name: 'stethoscope' },
    game: { Lib: Entypo, name: 'game-controller' },
    waterAlert: { Lib: MaterialCommunityIcons, name: 'water-alert-outline' },
    filter: { Lib: Feather, name: 'filter' },
    location: { Lib: Entypo, name: 'location-pin' },
    weather: { Lib: FontAwesome5, name: 'cloud-sun' },
    watering: { Lib: FontAwesome5, name: 'hand-holding-water' },
    thumbnails: { Lib: Foundation, name: 'thumbnails' },
    smile: { Lib: AntDesign, name: 'smileo' },
    plus: { Lib: AntDesign, name: 'plus' },
    droplet: { Lib: Feather, name: 'droplet' },
    seedPlus: { Lib: MaterialCommunityIcons, name: 'seed-plus' },
    play: { Lib: Feather, name: 'play' },
    pot: { Lib: MaterialCommunityIcons, name: 'pot-outline' },
    flower: { Lib: Entypo, name: 'flower' },
    bug: { Lib: Ionicons, name: 'bug-outline' },
    image: { Lib: Octicons, name: 'file-media' },
    magnifyScan: { Lib: MaterialCommunityIcons, name: 'magnify-scan' },
    penToSquare: { Lib: FontAwesome6, name: 'pen-to-square' },
    close: { Lib: AntDesign, name: 'close' },
    sparkles: { Lib: Ionicons, name: 'sparkles' },
    fullFlower: { Lib: MaterialCommunityIcons, name: 'flower' },
    login: { Lib: MaterialIcons, name: 'login' },
    eye: { Lib: FontAwesome, name: 'eye' },
    mouth: { Lib: MaterialCommunityIcons, name: 'eye-closed' },
    eyeHidden: { Lib: AntDesign, name: 'eye-invisible' },
    eyeShown: { Lib: AntDesign, name: 'eye' },
} as const;

export type IconName = keyof typeof Icons; // durch keyof nimmt sich der bre nur die keys also hier die namen
