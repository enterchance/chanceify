//! Your own profile, opened from your name in the account menu: your
//! picture, your plan and your playlists, without leaving chanceify.

use egui::{Sense, Vec2};

use crate::api::models::{Playlist, pick_image};
use crate::app::App;
use crate::model::{Action, Page};
use crate::theme::{self, Icon};

use super::widgets;

/// How big the profile picture is.
const PICTURE: f32 = 132.0;

pub fn show(app: &mut App, ui: &mut egui::Ui) {
    let palette = app.palette;
    let Some(user) = app.user.clone() else {
        ui.add_space(12.0);
        theme::subtle(ui, &palette, "Sign in to Spotify to see your profile.");
        return;
    };
    let name = user
        .display_name
        .clone()
        .filter(|name| !name.is_empty())
        .unwrap_or_else(|| user.id.clone());
    let own: Vec<Playlist> = app
        .library
        .playlists
        .get()
        .map(|list| {
            list.iter()
                .filter(|playlist| playlist.owner.id.as_deref() == Some(user.id.as_str()))
                .cloned()
                .collect()
        })
        .unwrap_or_default();
    let public = own
        .iter()
        .filter(|playlist| playlist.public != Some(false))
        .count();
    ui.add_space(12.0);
    ui.horizontal(|ui| {
        let (rect, _) = ui.allocate_exact_size(Vec2::splat(PICTURE), Sense::hover());
        widgets::paint_cover(
            ui,
            &palette,
            pick_image(&user.images, 300),
            rect,
            PICTURE / 2.0,
            Icon::User,
            Some(app.backend.art()),
        );
        ui.add_space(18.0);
        ui.vertical(|ui| {
            ui.add_space(26.0);
            theme::subtle(ui, &palette, "Profile");
            ui.label(
                egui::RichText::new(&name)
                    .font(theme::bold(34.0))
                    .color(palette.text),
            );
            let mut line = if own.len() == 1 {
                "1 playlist".to_owned()
            } else {
                format!("{} playlists", own.len())
            };
            if public != own.len() {
                line.push_str(&format!(" · {public} public"));
            }
            if let Some(product) = &user.product {
                line = format!("{} · {line}", product.to_lowercase());
            }
            ui.label(
                egui::RichText::new(line)
                    .font(theme::regular(theme::SMALL_TEXT))
                    .color(palette.secondary),
            );
            ui.add_space(8.0);
            ui.horizontal(|ui| {
                if theme::soft_button(ui, &palette, None, "Your top songs", false).clicked() {
                    app.actions.push(Action::Open(Page::TopSongs));
                }
                if theme::soft_button(ui, &palette, None, "Open on Spotify", false).clicked() {
                    app.actions.push(Action::OpenUrl(format!(
                        "https://open.spotify.com/user/{}",
                        user.id
                    )));
                }
            });
        });
    });
    ui.add_space(20.0);
    if own.is_empty() {
        return;
    }
    widgets::grid_shelf(ui, &palette, "Your playlists", |ui| {
        for playlist in &own {
            let playing_here = app.playing_context_uri().as_deref() == Some(playlist.uri.as_str())
                && app.believed_playing();
            let subtitle = if playlist.public == Some(false) {
                "Private"
            } else {
                "Public"
            };
            let card = widgets::card(
                ui,
                app,
                pick_image(&playlist.images, 300),
                &playlist.name,
                subtitle,
                widgets::CardCover::square(playing_here),
            );
            if card.play {
                if playing_here {
                    app.actions.push(Action::TogglePlay);
                } else {
                    app.actions.push(Action::PlayContext {
                        uri: playlist.uri.clone(),
                        offset_uri: None,
                        offset_index: None,
                    });
                }
            }
            if card.clicked {
                app.actions
                    .push(Action::Open(Page::Playlist(playlist.id.clone())));
            }
        }
    });
}
