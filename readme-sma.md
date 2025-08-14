# Homepage
Homepage (https://gethomepage.dev/) is a modern, fully static, fast, secure fully proxied, highly customizable application dashboard with integrations for over 100 services and translations into multiple languages. Easily configured via YAML files or through docker label discovery.

It allows users to build a homepage with their own bookmarks and widgets. It uses widgets already available and built, or you can create your own. Widgets can integrate with other services and applications through their APIs.

## Homepage Documentation

### Installation

https://gethomepage.dev/installation/

### Configuration

https://gethomepage.dev/configs/

### Widgets

https://gethomepage.dev/widgets/

# This Project

This project aims to create custom native widgets to be used in Homepage

Documentation is provided with tutorial on how to create widgets: https://gethomepage.dev/widgets/authoring/

The following sections of this document describe each new widget created on top of the existing ones in /scr/widgets

## ImmichTimeMachine

This widget integrates with an immich instance through its API.

Each time Homepage loads and the widget is shown, the widget randomly gets 1 asset from the immich library. 

This asset is from exactly X years ago, where X is a random year between the configured minYear and the current year. For example, if minYear is configured as 2012 and today is 24-Aug-2025, the widget gets one random Immich asset dated 24-Aug-X. If no asset is found try another year X. If no assets are found if all available X years, show "No asset found".

Assets are searched in all albums and from all users. Clicking on it opens the asset in immich.

Below the asset show a legend mentioning from how many years ago it is from.

### Settings and configurations

These are the settings and configurations of the widget to be specified in the Homepage services.yaml when adding the widget.

url- the immich api endpoint (required)
key- the immich api key (required)
minYear- don't return assets older than this minYear (year in 4 digits number) (default 5 years ago)
ttl- cache in seconds (default 60 seconds)
assetTypes- what assets to return (all, photos, videos)

### Immich API Documentation

https://immich.app/docs/api/

## ImmichFavorite

This widget integrates with an immich instance through its API.

Each time Homepage loads and the widget is shown, the widget randomly gets 1 asset marked as favorite from the immich library.

Assets are searched in all albums and from all users. Clicking on it opens the asset in immich.

Below the asset show a legend mentioning the date the asset was taken.

### Settings and configurations

These are the settings and configurations of the widget to be specified in the Homepage services.yaml when adding the widget.

url- the immich instance url (required)
key- the immich api key (required)
ttl- cache in seconds (default 60 seconds)
assetTypes- what assets to return (all, photos, videos)

### Immich API Documentation

https://immich.app/docs/api/